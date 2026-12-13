import pool from '../config/db.js';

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
        tipo_vehiculo,
        ocupa_cupo,
    } = datos;

    const { rows } = await client.query(
        `INSERT INTO registros_acceso
        (nombre_visitante, identificacion_visitante, usuario_visitado_id, motivo, conserje_id, observaciones, tiene_vehiculo, placa_vehiculo, tipo_vehiculo, ocupa_cupo)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        [
            nombre_visitante,
            identificacion_visitante,
            usuario_visitado_id,
            motivo,
            conserje_id,
            observaciones || '',
            tiene_vehiculo || false,
            placa_vehiculo,
            tiene_vehiculo ? (tipo_vehiculo || 'carro') : null,
            tiene_vehiculo ? (ocupa_cupo !== false) : false,
        ]
    );
    return rows[0];
};

export const actualizarSalida = async (registroId, client = pool) => {
    const { rows } = await client.query(
        `UPDATE registros_acceso
         SET fecha_salida = CURRENT_TIMESTAMP,
             fecha_salida_vehiculo = COALESCE(fecha_salida_vehiculo, CURRENT_TIMESTAMP)
         WHERE id = $1 AND fecha_salida IS NULL
         RETURNING *`,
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
               u.casa_apto, COALESCE(u.nombre_completo, 'Administración') AS visitado_nombre,
               r.fecha_entrada, r.motivo
        FROM registros_acceso r
        LEFT JOIN usuarios u ON r.usuario_visitado_id = u.id
        WHERE r.fecha_salida IS NULL
        ORDER BY r.fecha_entrada DESC
    `);
    return rows;
};

export const listarVisitantesActivos = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT * FROM (
            SELECT
                r.id,
                'registro_acceso'::text AS fuente,
                'visitante'::character varying AS origen,
                r.nombre_visitante,
                r.identificacion_visitante,
                COALESCE(u.nombre_completo, 'Administración') AS visitado_nombre,
                u.casa_apto,
                r.fecha_entrada,
                r.motivo,
                r.tiene_vehiculo,
                r.placa_vehiculo,
                r.tipo_vehiculo,
                r.ocupa_cupo,
                r.observaciones
            FROM registros_acceso r
            LEFT JOIN usuarios u ON r.usuario_visitado_id = u.id
            WHERE r.fecha_salida IS NULL

            UNION ALL

            SELECT
                m.id,
                'movimiento_parqueadero'::text AS fuente,
                m.origen,
                COALESCE(u.nombre_completo, 'Sin propietario') AS nombre_visitante,
                NULL::character varying AS identificacion_visitante,
                u.nombre_completo AS visitado_nombre,
                m.casa_apto,
                m.fecha_entrada,
                NULL::character varying AS motivo,
                TRUE AS tiene_vehiculo,
                m.placa AS placa_vehiculo,
                COALESCE(m.tipo_vehiculo, v.tipo, 'carro') AS tipo_vehiculo,
                m.ocupa_cupo,
                m.observaciones
            FROM movimientos_parqueadero m
            LEFT JOIN vehiculos v ON v.id = m.vehiculo_id
            LEFT JOIN usuarios u ON u.id = m.usuario_id
            WHERE m.fecha_salida IS NULL
        ) activos
        ORDER BY fecha_entrada DESC
    `);
    return rows;
};

export const listarHistorial = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT * FROM (
            SELECT
                r.id,
                'registro_acceso'::text AS fuente,
                'visitante'::character varying AS origen,
                r.nombre_visitante,
                r.identificacion_visitante,
                r.placa_vehiculo,
                r.tipo_vehiculo,
                r.ocupa_cupo,
                r.motivo,
                r.fecha_entrada,
                r.fecha_salida,
                r.fecha_salida_vehiculo,
                COALESCE(u.nombre_completo, 'Administración') AS visitado_nombre,
                u.casa_apto,
                r.observaciones
            FROM registros_acceso r
            LEFT JOIN usuarios u ON r.usuario_visitado_id = u.id

            UNION ALL

            SELECT
                m.id,
                'movimiento_parqueadero'::text AS fuente,
                m.origen,
                COALESCE(u.nombre_completo, 'Sin propietario') AS nombre_visitante,
                NULL::character varying AS identificacion_visitante,
                m.placa AS placa_vehiculo,
                COALESCE(m.tipo_vehiculo, v.tipo, 'carro') AS tipo_vehiculo,
                m.ocupa_cupo,
                NULL::character varying AS motivo,
                m.fecha_entrada,
                m.fecha_salida,
                m.fecha_salida AS fecha_salida_vehiculo,
                u.nombre_completo AS visitado_nombre,
                m.casa_apto,
                m.observaciones
            FROM movimientos_parqueadero m
            LEFT JOIN vehiculos v ON v.id = m.vehiculo_id
            LEFT JOIN usuarios u ON u.id = m.usuario_id
        ) historial
        ORDER BY fecha_entrada DESC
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
