export const TIPOS_VEHICULO = ['carro', 'moto'];

export const ETIQUETAS_TIPO_VEHICULO = {
    carro: 'Carro',
    moto: 'Moto',
};

/**
 * Normaliza el tipo de vehículo a "carro" o "moto".
 * Cualquier valor no reconocido se trata como carro.
 */
export const normalizarTipoVehiculo = (tipo) => {
    const valor = typeof tipo === 'string' ? tipo.trim().toLowerCase() : '';
    return valor.includes('moto') ? 'moto' : 'carro';
};

/**
 * Capacidad de parqueadero configurada por tipo.
 * Si la unidad no tiene columnas por tipo, usa el total como carros.
 */
export const capacidadesPorTipo = (unidad) => {
    const total = Math.max(0, Number(unidad?.parqueaderos_totales) || 0);
    let carro = Math.max(0, Number(unidad?.parqueaderos_carros) || 0);
    let moto = Math.max(0, Number(unidad?.parqueaderos_motos) || 0);

    if (carro === 0 && moto === 0 && total > 0) {
        carro = total;
    }

    return { carro, moto, total };
};

/**
 * Un carro siempre ocupa cupo. Una moto solo ocupa cupo si la unidad
 * tiene parqueadero de motos configurado; si no, es solo registro.
 */
export const tipoOcupaCupo = (tipo, unidad) => {
    if (tipo === 'moto') {
        return capacidadesPorTipo(unidad).moto > 0;
    }

    return true;
};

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
