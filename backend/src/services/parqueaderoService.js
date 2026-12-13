import * as ParqueaderoRepository from '../repositories/parqueaderoRepository.js';
import * as UsuarioRepository from '../repositories/usuarioRepository.js';
import * as MinutaRepository from '../repositories/minutaRepository.js';
import { withTransaction } from '../utils/transaction.js';
import { normalizarPlaca } from '../utils/placa.js';
import {
    capacidadesPorTipo,
    estadoParqueaderoVehiculo,
    normalizarTipoVehiculo,
    tipoOcupaCupo,
} from '../utils/parqueadero.js';
import { AppError } from '../errors/AppError.js';

const normalizarDias = (dias) => {
    if (!Array.isArray(dias)) {
        throw new AppError('DIAS_INVALIDOS', 400, 'Los días de parqueadero deben ser una lista.');
    }

    const normalizados = [...new Set(
        dias
            .map((dia) => Number(dia))
            .filter((dia) => Number.isInteger(dia) && dia >= 1 && dia <= 7)
    )];

    if (normalizados.length !== dias.length) {
        throw new AppError('DIAS_INVALIDOS', 400, 'Los días deben ser números entre 1 y 7.');
    }

    return normalizados.sort((a, b) => a - b);
};

const tiposIniciales = (capacidades) => ({
    carro: { total: capacidades.carro, dentro: 0, ocupados: 0, sin_cupo: 0 },
    moto: { total: capacidades.moto, dentro: 0, ocupados: 0, sin_cupo: 0 },
});

export const calcularEstado = async (client) => {
    const unidad = await ParqueaderoRepository.findUnidad(client);
    const capacidades = capacidadesPorTipo(unidad);

    const [movimientos, visitantes, activosHoy] = await Promise.all([
        ParqueaderoRepository.contarMovimientosDentroAgrupados(client),
        ParqueaderoRepository.contarVisitantesConVehiculoDentroAgrupados(client),
        ParqueaderoRepository.contarActivosHoyPorTipo(client),
    ]);

    const tipos = tiposIniciales(capacidades);
    let propietariosDentro = 0;
    let externosDentro = 0;
    let visitantesDentro = 0;

    const acumular = (fila, origen) => {
        const tipo = fila.tipo === 'moto' ? 'moto' : 'carro';
        const cantidad = Number(fila.count) || 0;
        const info = tipos[tipo];

        info.dentro += cantidad;

        if (fila.ocupa_cupo) {
            info.ocupados += cantidad;
        } else {
            info.sin_cupo += cantidad;
            return;
        }

        if (origen === 'propietario') propietariosDentro += cantidad;
        if (origen === 'externo') externosDentro += cantidad;
        if (origen === 'visitante') visitantesDentro += cantidad;
    };

    for (const fila of movimientos) {
        acumular(fila, fila.origen);
    }

    for (const fila of visitantes) {
        acumular(fila, 'visitante');
    }

    // Solo reservan cupo los vehículos cuyo tipo ocupa cupo.
    const activos = (activosHoy.carro || 0)
        + (capacidades.moto > 0 ? (activosHoy.moto || 0) : 0);

    const reservados = Math.max(activos, propietariosDentro);
    const ocupados = propietariosDentro + externosDentro + visitantesDentro;
    const disponibles = Math.max(
        0,
        capacidades.total - reservados - externosDentro - visitantesDentro
    );
    const comprometidos = Math.max(0, capacidades.total - disponibles);

    return {
        total: capacidades.total,
        ocupados,
        disponibles,
        reservados,
        activos_hoy: activos,
        propietarios_dentro: propietariosDentro,
        externos_dentro: externosDentro,
        visitantes_dentro: visitantesDentro,
        // Alias conservado para validaciones y compatibilidad del contrato.
        cupos_no_residentes: disponibles,
        comprometidos,
        porcentaje_comprometido: capacidades.total > 0
            ? Math.round((comprometidos / capacidades.total) * 100)
            : 0,
        sobrecupo: activos > capacidades.total,
        tipos,
    };
};

export const obtenerEstadoParqueadero = async () => {
    return calcularEstado();
};

const validarPlaca = (placa) => {
    const placaNormalizada = normalizarPlaca(placa);

    if (!placaNormalizada) {
        throw new AppError('PLACA_REQUERIDA', 400, 'La placa es obligatoria.');
    }

    if (placaNormalizada.length > 20) {
        throw new AppError('PLACA_INVALIDA', 400, 'La placa no puede superar 20 caracteres.');
    }

    return placaNormalizada;
};

const validarTipoVehiculo = (tipo) => {
    if (tipo === undefined || tipo === null || tipo === '') {
        throw new AppError(
            'TIPO_VEHICULO_REQUERIDO',
            400,
            'Debe indicar si el vehículo es carro o moto.'
        );
    }

    return normalizarTipoVehiculo(tipo);
};

const asegurarPlacaLibre = async (placa, client) => {
    const movimiento = await ParqueaderoRepository.findMovimientoActivoByPlaca(placa, client);

    if (movimiento) {
        throw new AppError('VEHICULO_YA_DENTRO', 409, 'El vehículo ya está registrado dentro.');
    }

    const visitante = await ParqueaderoRepository.findVisitanteVehiculoActivoByPlaca(placa, client);

    if (visitante) {
        throw new AppError('VEHICULO_YA_DENTRO', 409, 'El vehículo ya está registrado dentro.');
    }
};

const mensajeVehiculoNoHabilitado = (vehiculo) => {
    if (!vehiculo.parqueadero_activo) {
        return 'Vehículo desactivado por administración.';
    }

    return 'El vehículo no está habilitado para parqueadero hoy.';
};

export const registrarEntrada = async (datos, registradoPor) => {
    const placa = validarPlaca(datos.placa);
    const observaciones = typeof datos.observaciones === 'string'
        ? datos.observaciones.trim()
        : '';

    const resultado = await withTransaction(async (client) => {
        const unidad = await ParqueaderoRepository.findUnidadForUpdate(client);

        if (!unidad || capacidadesPorTipo(unidad).total <= 0) {
            throw new AppError(
                'PARQUEADERO_NO_CONFIGURADO',
                400,
                'El parqueadero no tiene cupos configurados.'
            );
        }

        await asegurarPlacaLibre(placa, client);

        const vehiculo = await ParqueaderoRepository.findVehiculoByPlaca(placa, client);

        if (vehiculo) {
            if (vehiculo.propietario_rol !== 'propietario' || !vehiculo.propietario_activo) {
                throw new AppError(
                    'PROPIETARIO_INACTIVO',
                    403,
                    'El propietario del vehículo está desactivado.'
                );
            }

            if (!vehiculo.habilitado_hoy) {
                throw new AppError(
                    'VEHICULO_NO_HABILITADO',
                    403,
                    mensajeVehiculoNoHabilitado(vehiculo)
                );
            }

            const tipo = normalizarTipoVehiculo(vehiculo.tipo);
            const ocupaCupo = tipoOcupaCupo(tipo, unidad);
            const estado = await calcularEstado(client);

            if (ocupaCupo && estado.ocupados >= estado.total) {
                throw new AppError(
                    'PARQUEADERO_LLENO',
                    409,
                    'No se puede registrar el ingreso porque no hay cupo disponible para parqueadero vehicular.'
                );
            }

            const movimiento = await ParqueaderoRepository.insertarMovimiento({
                vehiculo_id: vehiculo.id,
                usuario_id: vehiculo.usuario_id,
                casa_apto: vehiculo.casa_apto,
                placa,
                tipo_vehiculo: tipo,
                ocupa_cupo: ocupaCupo,
                origen: 'propietario',
                registrado_por: registradoPor,
                observaciones,
            }, client);

            return { movimiento, estado: await calcularEstado(client) };
        }

        if (!datos.usuario_id) {
            throw new AppError(
                'PROPIETARIO_REQUERIDO',
                400,
                'Debe indicar el propietario relacionado con el vehículo.'
            );
        }

        const propietario = await UsuarioRepository.findById(datos.usuario_id, client);

        if (!propietario || propietario.rol !== 'propietario' || !propietario.activo) {
            throw new AppError(
                'PROPIETARIO_INACTIVO',
                400,
                'El propietario relacionado no existe o está desactivado.'
            );
        }

        const tipo = validarTipoVehiculo(datos.tipo_vehiculo);
        const ocupaCupo = tipoOcupaCupo(tipo, unidad);
        const estado = await calcularEstado(client);

        if (ocupaCupo && estado.cupos_no_residentes <= 0) {
            throw new AppError(
                'SIN_CUPO_NO_RESIDENTES',
                409,
                'No se puede registrar el ingreso porque no hay cupo disponible para parqueadero vehicular.'
            );
        }

        const movimiento = await ParqueaderoRepository.insertarMovimiento({
            vehiculo_id: null,
            usuario_id: propietario.id,
            casa_apto: propietario.casa_apto,
            placa,
            tipo_vehiculo: tipo,
            ocupa_cupo: ocupaCupo,
            origen: 'externo',
            registrado_por: registradoPor,
            observaciones,
        }, client);

        if (observaciones) {
            const descripcion = [
                `Ingreso de vehículo externo ${placa} (${tipo}).`,
                `Propietario: ${propietario.nombre_completo}.`,
                `Casa/Apto: ${propietario.casa_apto || 'No indicada'}.`,
                `Observación: ${observaciones}`,
            ].join(' ');

            await MinutaRepository.create({
                descripcion,
                usuarioId: registradoPor,
                categoria: 'Parqueadero',
                importancia: 'NORMAL',
            }, client);
        }

        return { movimiento, estado: await calcularEstado(client) };
    });

    return resultado;
};

export const registrarSalida = async (placaRecibida) => {
    const placa = validarPlaca(placaRecibida);

    return withTransaction(async (client) => {
        const movimiento = await ParqueaderoRepository.findMovimientoActivoByPlaca(placa, client);

        if (movimiento) {
            const cerrado = await ParqueaderoRepository.cerrarMovimiento(movimiento.id, client);
            return {
                origen: movimiento.origen,
                movimiento: cerrado,
                estado: await calcularEstado(client),
            };
        }

        const visitante = await ParqueaderoRepository.findVisitanteVehiculoActivoByPlaca(placa, client);

        if (visitante) {
            const cerrado = await ParqueaderoRepository.cerrarVehiculoVisitante(visitante.id, client);
            return {
                origen: 'visitante',
                movimiento: cerrado,
                estado: await calcularEstado(client),
            };
        }

        throw new AppError('VEHICULO_NO_ENCONTRADO', 404, 'No hay un vehículo activo con esa placa.');
    });
};

export const listarVehiculos = async (termino = '') => {
    const vehiculos = await ParqueaderoRepository.listarVehiculos(termino);

    return vehiculos.map((vehiculo) => ({
        ...vehiculo,
        tipo: normalizarTipoVehiculo(vehiculo.tipo),
        dias_parqueadero: (vehiculo.dias_parqueadero || []).map(Number),
        ...estadoParqueaderoVehiculo(vehiculo),
    }));
};

export const listarMovimientos = async (estado = 'activos', limite = 100) => {
    if (estado === 'activos') {
        return ParqueaderoRepository.listarMovimientosActivos();
    }

    if (estado === 'historial') {
        const limiteNumero = Math.min(Math.max(parseInt(limite, 10) || 100, 1), 500);
        return ParqueaderoRepository.listarHistorial(limiteNumero);
    }

    throw new AppError('ESTADO_INVALIDO', 400, 'Estado de movimientos inválido.');
};

const parsearCupo = (valor, actual, nombre) => {
    if (valor === undefined) return actual;
    if (valor === null || valor === '') return 0;

    const numero = Number(valor);

    if (!Number.isInteger(numero) || numero < 0) {
        throw new AppError(
            'CAPACIDAD_INVALIDA',
            400,
            `Los cupos de ${nombre} deben ser un número entero mayor o igual a 0.`
        );
    }

    return numero;
};

export const actualizarCapacidad = async (datos) => {
    return withTransaction(async (client) => {
        const unidad = await ParqueaderoRepository.findUnidadForUpdate(client);

        if (!unidad) {
            throw new AppError(
                'UNIDAD_NO_CONFIGURADA',
                404,
                'La unidad residencial no está configurada.'
            );
        }

        const actuales = capacidadesPorTipo(unidad);
        const carros = parsearCupo(datos.parqueaderos_carros, actuales.carro, 'carros');
        const motos = parsearCupo(datos.parqueaderos_motos, actuales.moto, 'motos');

        if (carros + motos <= 0) {
            throw new AppError(
                'CAPACIDAD_INVALIDA',
                400,
                'Debe configurar al menos un parqueadero de carros o motos.'
            );
        }

        const estado = await calcularEstado(client);

        if (carros < estado.tipos.carro.ocupados) {
            throw new AppError(
                'CAPACIDAD_INVALIDA',
                400,
                `No puedes dejar menos cupos de carros que los carros que están dentro (${estado.tipos.carro.ocupados}).`
            );
        }

        if (motos < estado.tipos.moto.ocupados) {
            throw new AppError(
                'CAPACIDAD_INVALIDA',
                400,
                `No puedes dejar menos cupos de motos que las motos que están dentro (${estado.tipos.moto.ocupados}).`
            );
        }

        await ParqueaderoRepository.actualizarCapacidadUnidad({ carros, motos }, client);

        return {
            capacidad: { carros, motos, total: carros + motos },
            estado: await calcularEstado(client),
        };
    });
};

export const actualizarVehiculo = async (id, datos) => {
    const vehiculoId = parseInt(id, 10);

    if (isNaN(vehiculoId)) {
        throw new AppError('VEHICULO_NO_ENCONTRADO', 404, 'Vehículo no encontrado.');
    }

    const campos = {};

    if (datos.parqueadero_activo !== undefined) {
        if (typeof datos.parqueadero_activo !== 'boolean') {
            throw new AppError(
                'ESTADO_PARQUEADERO_INVALIDO',
                400,
                'El estado de parqueadero debe ser verdadero o falso.'
            );
        }
        campos.parqueadero_activo = datos.parqueadero_activo;
    }

    if (datos.dias !== undefined) {
        campos.dias = normalizarDias(datos.dias);
    }

    if (Object.keys(campos).length === 0) {
        throw new AppError('SIN_CAMBIOS', 400, 'No se recibieron cambios para el vehículo.');
    }

    return withTransaction(async (client) => {
        const existente = await ParqueaderoRepository.findVehiculoConDias(vehiculoId, client);

        if (!existente) {
            throw new AppError('VEHICULO_NO_ENCONTRADO', 404, 'Vehículo no encontrado.');
        }

        if (campos.parqueadero_activo !== undefined) {
            await ParqueaderoRepository.actualizarParqueaderoActivo(
                vehiculoId,
                campos.parqueadero_activo,
                client
            );
        }

        if (campos.dias !== undefined) {
            await ParqueaderoRepository.reemplazarDiasParqueadero(vehiculoId, campos.dias, client);
        }

        const actualizado = await ParqueaderoRepository.findVehiculoConDias(vehiculoId, client);

        return {
            ...actualizado,
            tipo: normalizarTipoVehiculo(actualizado.tipo),
            dias_parqueadero: (actualizado.dias_parqueadero || []).map(Number),
            ...estadoParqueaderoVehiculo(actualizado),
        };
    });
};
