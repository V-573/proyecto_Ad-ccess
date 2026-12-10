import * as AccesoRepository from '../repositories/accesoRepository.js';
import { AppError } from '../errors/AppError.js';

export const MOTIVOS_PERMITIDOS = ['personal', 'trabajador', 'domicilio', 'mantenimiento'];

export const obtenerEstadoParqueadero = async () => {
    const unidad = await AccesoRepository.findCapacidadParqueadero();
    const totalCapacidad = unidad ? parseInt(unidad.parqueaderos_totales) : 0;
    const ocupados = await AccesoRepository.contarVehiculosOcupados();

    return {
        total: totalCapacidad,
        ocupados,
        disponibles: Math.max(0, totalCapacidad - ocupados),
    };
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

    if (tiene_vehiculo) {
        const estado = await obtenerEstadoParqueadero();
        if (estado.disponibles <= 0) {
            throw new AppError(
                'CAPACIDAD_PARQUEADERO_AGOTADA',
                400,
                'No hay cupos de parqueadero disponibles.'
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
        placa_vehiculo: tiene_vehiculo ? placa_vehiculo.toUpperCase() : null,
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
