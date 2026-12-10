import pool from '../config/db.js';

export const findCapacidadParqueadero = async (client = pool) => {
    const { rows } = await client.query(
        'SELECT parqueaderos_totales FROM unidades_residenciales LIMIT 1'
    );
    return rows[0];
};

export const contarVehiculosOcupados = async (client = pool) => {
    const { rows } = await client.query(
        'SELECT COUNT(*)::int AS count FROM registros_acceso WHERE tiene_vehiculo = TRUE AND fecha_salida IS NULL'
    );
    return rows[0].count;
};

export const insertarEntrada = async (datos, client = pool) => {
    const {
        nombre_visitante,
        identificacion_visitante,
        usuario_visitado_id,
        motivo,
        conserje_id,
        observaciones,
        tiene_vehiculo,
        placa_vehiculo,
    } = datos;

    const { rows } = await client.query(
        `INSERT INTO registros_acceso
        (nombre_visitante, identificacion_visitante, usuario_visitado_id, motivo, conserje_id, observaciones, tiene_vehiculo, placa_vehiculo)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [
            nombre_visitante,
            identificacion_visitante,
            usuario_visitado_id,
            motivo,
            conserje_id,
            observaciones || '',
            tiene_vehiculo || false,
            placa_vehiculo,
        ]
    );
    return rows[0];
};

export const actualizarSalida = async (registroId, client = pool) => {
    const { rows } = await client.query(
        'UPDATE registros_acceso SET fecha_salida = CURRENT_TIMESTAMP WHERE id = $1 AND fecha_salida IS NULL RETURNING *',
        [registroId]
    );
    return rows[0];
};

export const listarMovimientos = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT r.*, u.nombre_completo as visitado_nombre, g.nombre_completo as conserje_nombre
        FROM registros_acceso r
        LEFT JOIN usuarios u ON r.usuario_visitado_id = u.id
        LEFT JOIN usuarios g ON r.conserje_id = g.id
        ORDER BY r.fecha_entrada DESC
    `);
    return rows;
};

export const listarPresentes = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT r.id, r.nombre_visitante, r.identificacion_visitante,
               u.casa_apto, r.fecha_entrada, r.motivo
        FROM registros_acceso r
        JOIN usuarios u ON r.usuario_visitado_id = u.id
        WHERE r.fecha_salida IS NULL
        ORDER BY r.fecha_entrada DESC
    `);
    return rows;
};

export const listarVisitantesActivos = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT r.*, u.nombre_completo as visitado_nombre, u.casa_apto
        FROM registros_acceso r
        JOIN usuarios u ON r.usuario_visitado_id = u.id
        WHERE r.fecha_salida IS NULL
        ORDER BY r.fecha_entrada DESC
    `);
    return rows;
};

export const listarHistorial = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT
            r.id,
            r.nombre_visitante,
            r.identificacion_visitante,
            r.placa_vehiculo,
            r.motivo,
            r.fecha_entrada,
            r.fecha_salida,
            u.nombre_completo as visitado_nombre,
            u.casa_apto
        FROM registros_acceso r
        JOIN usuarios u ON r.usuario_visitado_id = u.id
        ORDER BY r.fecha_entrada DESC
    `);
    return rows;
};

export const listarActivos = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT
            id,
            nombre_visitante,
            identificacion_visitante AS identificacion,
            fecha_entrada,
            placa_vehiculo
        FROM public.registros_acceso
        WHERE fecha_salida IS NULL
        ORDER BY fecha_entrada DESC
    `);
    return rows;
};
