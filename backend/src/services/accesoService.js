import * as AccesoRepository from '../repositories/accesoRepository.js';
import * as ParqueaderoRepository from '../repositories/parqueaderoRepository.js';
import * as ParqueaderoService from './parqueaderoService.js';
import * as UsuarioRepository from '../repositories/usuarioRepository.js';
import { withTransaction } from '../utils/transaction.js';
import { normalizarPlaca } from '../utils/placa.js';
import { normalizarTipoVehiculo, tipoOcupaCupo } from '../utils/parqueadero.js';
import { AppError } from '../errors/AppError.js';

export const MOTIVOS_PERMITIDOS = ['personal', 'trabajador', 'domicilio', 'mantenimiento', 'administracion'];

export const obtenerEstadoParqueadero = async () => {
    return ParqueaderoService.obtenerEstadoParqueadero();
};

export const registrarEntrada = async (datos, usuarioId) => {
    const {
        nombre_visitante,
        identificacion_visitante,
        usuario_visitado_id,
        motivo,
        observaciones,
        tiene_vehiculo,
        placa_vehiculo,
        tipo_vehiculo,
        destino_administracion,
    } = datos;

    const motivoNormalizado = typeof motivo === 'string' ? motivo.trim().toLowerCase() : motivo;

    if (motivoNormalizado && !MOTIVOS_PERMITIDOS.includes(motivoNormalizado)) {
        throw new AppError('MOTIVO_INVALIDO', 400, 'Motivo de visita inválido');
    }

    const esAdministracion = destino_administracion === true
        || usuario_visitado_id === 'administracion'
        || motivoNormalizado === 'administracion';
    const usuarioVisitadoId = esAdministracion ? null : usuario_visitado_id;

    const placaNormalizada = tiene_vehiculo ? normalizarPlaca(placa_vehiculo) : null;

    if (tiene_vehiculo && !placaNormalizada) {
        throw new AppError('PLACA_REQUERIDA', 400, 'La placa del vehículo es obligatoria.');
    }

    if (tiene_vehiculo && (tipo_vehiculo === undefined || tipo_vehiculo === null || tipo_vehiculo === '')) {
        throw new AppError(
            'TIPO_VEHICULO_REQUERIDO',
            400,
            'Debe indicar si el vehículo es carro o moto.'
        );
    }

    const tipoNormalizado = tiene_vehiculo ? normalizarTipoVehiculo(tipo_vehiculo) : null;

    return withTransaction(async (client) => {
        if (!esAdministracion) {
            if (!usuarioVisitadoId) {
                throw new AppError(
                    'PROPIETARIO_REQUERIDO',
                    400,
                    'Selecciona un propietario o el tipo Administración.'
                );
            }

            const propietario = await UsuarioRepository.findById(usuarioVisitadoId, client);

            if (!propietario || propietario.rol !== 'propietario' || !propietario.activo) {
                throw new AppError(
                    'PROPIETARIO_INACTIVO',
                    400,
                    'El propietario seleccionado no existe o está desactivado.'
                );
            }
        }

        const unidad = await ParqueaderoRepository.findUnidadForUpdate(client);
        const ocupaCupo = tiene_vehiculo
            ? tipoOcupaCupo(tipoNormalizado, unidad)
            : false;

        if (tiene_vehiculo) {
            const movimiento = await ParqueaderoRepository.findMovimientoActivoByPlaca(
                placaNormalizada,
                client
            );

            if (movimiento) {
                throw new AppError(
                    'VEHICULO_YA_DENTRO',
                    409,
                    'El vehículo ya está registrado dentro.'
                );
            }

            const visitanteActivo = await ParqueaderoRepository.findVisitanteVehiculoActivoByPlaca(
                placaNormalizada,
                client
            );

            if (visitanteActivo) {
                throw new AppError(
                    'VEHICULO_YA_DENTRO',
                    409,
                    'El vehículo ya está registrado dentro.'
                );
            }

            if (ocupaCupo) {
                const estado = await ParqueaderoService.calcularEstado(client);

                if (estado.total <= 0) {
                    throw new AppError(
                        'PARQUEADERO_NO_CONFIGURADO',
                        400,
                        'El parqueadero no tiene cupos configurados.'
                    );
                }

                if (estado.cupos_no_residentes <= 0) {
                    throw new AppError(
                        'SIN_CUPO_NO_RESIDENTES',
                        409,
                        'No hay cupos de parqueadero disponibles para vehículos no residentes.'
                    );
                }
            }
        }

        return AccesoRepository.insertarEntrada({
            nombre_visitante,
            identificacion_visitante,
            usuario_visitado_id: usuarioVisitadoId,
            motivo: motivoNormalizado,
            conserje_id: usuarioId,
            observaciones: observaciones || '',
            tiene_vehiculo: tiene_vehiculo || false,
            placa_vehiculo: tiene_vehiculo ? placaNormalizada : null,
            tipo_vehiculo: tipoNormalizado,
            ocupa_cupo: ocupaCupo,
        }, client);
    });
};

export const registrarSalida = async (registroId) => {
    const registro = await AccesoRepository.actualizarSalida(registroId);

    if (!registro) {
        throw new AppError(
            'REGISTRO_NO_ENCONTRADO',
            404,
            'Registro no encontrado o ya finalizado'
        );
    }

    return registro;
};

export const listarMovimientos = async () => {
    return AccesoRepository.listarMovimientos();
};

export const obtenerPresentes = async () => {
    return AccesoRepository.listarPresentes();
};

export const listarVisitantesActivos = async () => {
    return AccesoRepository.listarVisitantesActivos();
};

export const listarHistorialVisitantes = async () => {
    return AccesoRepository.listarHistorial();
};

export const listarActivos = async () => {
    return AccesoRepository.listarActivos();
};
