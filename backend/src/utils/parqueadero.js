export const DIAS_SEMANA = [1, 2, 3, 4, 5, 6, 7];

export const diaActualIso = () => new Date().getDay() || 7;

/**
 * Calcula el estado de parqueadero de un vehículo registrado.
 * - dias vacío = habilitado todos los días.
 * - parqueadero_activo = false = desactivado por administración.
 */
export const estadoParqueaderoVehiculo = (vehiculo) => {
    if (!vehiculo.parqueadero_activo) {
        return {
            habilitado_hoy: false,
            estado_parqueadero: 'desactivado',
        };
    }

    const dias = (vehiculo.dias_parqueadero || []).map(Number);

    if (dias.length === 0) {
        return {
            habilitado_hoy: true,
            estado_parqueadero: 'siempre',
        };
    }

    const habilitadoHoy = dias.includes(diaActualIso());

    return {
        habilitado_hoy: habilitadoHoy,
        estado_parqueadero: habilitadoHoy ? 'habilitado' : 'fuera_turno',
    };
};
