import * as AccesoRepository from '../repositories/accesoRepository.js';
import * as ParqueaderoRepository from '../repositories/parqueaderoRepository.js';
import * as ParqueaderoService from './parqueaderoService.js';
import { withTransaction } from '../utils/transaction.js';
import { normalizarPlaca } from '../utils/placa.js';
import { AppError } from '../errors/AppError.js';

export const MOTIVOS_PERMITIDOS = ['personal', 'trabajador', 'domicilio', 'mantenimiento'];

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
    } = datos;

    const motivoNormalizado = typeof motivo === 'string' ? motivo.trim().toLowerCase() : motivo;

    if (motivoNormalizado && !MOTIVOS_PERMITIDOS.includes(motivoNormalizado)) {
        throw new AppError('MOTIVO_INVALIDO', 400, 'Motivo de visita inválido');
    }

    const placaNormalizada = tiene_vehiculo ? normalizarPlaca(placa_vehiculo) : null;

    if (tiene_vehiculo && !placaNormalizada) {
        throw new AppError('PLACA_REQUERIDA', 400, 'La placa del vehículo es obligatoria.');
    }

    return withTransaction(async (client) => {
        const unidad = await ParqueaderoRepository.findUnidadForUpdate(client);
        const total = Math.max(0, Number(unidad?.parqueaderos_totales) || 0);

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

            const estado = await ParqueaderoService.calcularEstado(client);

            if (total <= 0 || estado.cupos_no_residentes <= 0) {
                throw new AppError(
                    'SIN_CUPO_NO_RESIDENTES',
                    409,
                    'No hay cupos de parqueadero disponibles para vehículos no residentes.'
                );
            }
        }

        return AccesoRepository.insertarEntrada({
            nombre_visitante,
            identificacion_visitante,
            usuario_visitado_id,
            motivo: motivoNormalizado,
            conserje_id: usuarioId,
            observaciones: observaciones || '',
            tiene_vehiculo: tiene_vehiculo || false,
            placa_vehiculo: tiene_vehiculo ? placaNormalizada : null,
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
