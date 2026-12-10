import * as ParqueaderoRepository from '../repositories/parqueaderoRepository.js';
import * as UsuarioRepository from '../repositories/usuarioRepository.js';
import { withTransaction } from '../utils/transaction.js';
import { normalizarPlaca } from '../utils/placa.js';
import {
    capacidadesPorTipo,
    estadoParqueaderoVehiculo,
    normalizarTipoVehiculo,
    TIPOS_VEHICULO,
} from '../utils/parqueadero.js';
import { AppError } from '../errors/AppError.js';

const nombreTipo = (tipo) => (tipo === 'moto' ? 'motos' : 'carros');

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

const construirEstadoTipo = (total, datos) => {
    const reservados = Math.max(datos.activosHoy, datos.residentes);
    const ocupados = datos.residentes + datos.externos + datos.visitantes;

    return {
        total,
        ocupados,
        disponibles: Math.max(0, total - ocupados),
        reservados,
        activos_hoy: datos.activosHoy,
        propietarios_dentro: datos.residentes,
        externos_dentro: datos.externos,
        visitantes_dentro: datos.visitantes,
        cupos_no_residentes: Math.max(
            0,
            total - reservados - datos.externos - datos.visitantes
        ),
        sobrecupo: total > 0 && datos.activosHoy > total,
    };
};

export const calcularEstado = async (client) => {
    const unidad = await ParqueaderoRepository.findUnidad(client);
    const capacidades = capacidadesPorTipo(unidad);

    const [residentes, externos, visitantes, activosHoy] = await Promise.all([
        ParqueaderoRepository.contarResidentesDentroPorTipo(client),
        ParqueaderoRepository.contarExternosDentroPorTipo(client),
        ParqueaderoRepository.contarVisitantesConVehiculoDentroPorTipo(client),
        ParqueaderoRepository.contarActivosHoyPorTipo(client),
    ]);

    const tipos = {};

    for (const tipo of TIPOS_VEHICULO) {
        const totalTipo = capacidades[tipo];

        tipos[tipo] = construirEstadoTipo(totalTipo, {
            residentes: residentes[tipo] || 0,
            externos: externos[tipo] || 0,
            visitantes: visitantes[tipo] || 0,
            // Un tipo sin cupos configurados no reserva espacios.
            activosHoy: totalTipo > 0 ? (activosHoy[tipo] || 0) : 0,
        });
    }

    const sumar = (campo) => TIPOS_VEHICULO.reduce(
        (total, tipo) => total + tipos[tipo][campo],
        0
    );

    return {
        total: sumar('total'),
        ocupados: sumar('ocupados'),
        disponibles: sumar('disponibles'),
        reservados: sumar('reservados'),
        activos_hoy: sumar('activos_hoy'),
        propietarios_dentro: sumar('propietarios_dentro'),
        externos_dentro: sumar('externos_dentro'),
        visitantes_dentro: sumar('visitantes_dentro'),
        cupos_no_residentes: sumar('cupos_no_residentes'),
        sobrecupo: TIPOS_VEHICULO.some((tipo) => tipos[tipo].sobrecupo),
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

const estadoTipoValido = (estado, tipo) => {
    const estadoTipo = estado.tipos[tipo];

    if (!estadoTipo || estadoTipo.total <= 0) {
        throw new AppError(
            'TIPO_NO_CONFIGURADO',
            400,
            `No hay parqueaderos configurados para ${nombreTipo(tipo)}.`
        );
    }

    return estadoTipo;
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
            const estado = await calcularEstado(client);
            const estadoTipo = estadoTipoValido(estado, tipo);

            if (estadoTipo.ocupados >= estadoTipo.total) {
                throw new AppError(
                    'PARQUEADERO_LLENO',
                    409,
                    `No hay cupos disponibles para ${nombreTipo(tipo)} en el parqueadero.`
                );
            }

            const movimiento = await ParqueaderoRepository.insertarMovimiento({
                vehiculo_id: vehiculo.id,
                usuario_id: vehiculo.usuario_id,
                casa_apto: vehiculo.casa_apto,
                placa,
                tipo_vehiculo: tipo,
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
        const estado = await calcularEstado(client);
        const estadoTipo = estadoTipoValido(estado, tipo);

        if (estadoTipo.cupos_no_residentes <= 0) {
            throw new AppError(
                'SIN_CUPO_NO_RESIDENTES',
                409,
                `No hay cupos disponibles para ${nombreTipo(tipo)} no residentes.`
            );
        }

        const movimiento = await ParqueaderoRepository.insertarMovimiento({
            vehiculo_id: null,
            usuario_id: propietario.id,
            casa_apto: propietario.casa_apto,
            placa,
            tipo_vehiculo: tipo,
            origen: 'externo',
            registrado_por: registradoPor,
            observaciones,
        }, client);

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
