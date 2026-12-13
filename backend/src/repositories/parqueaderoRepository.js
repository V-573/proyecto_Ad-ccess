import pool from '../config/db.js';

const PLACA_NORMALIZADA = "regexp_replace(upper(btrim(placa)), '[[:space:]]', '', 'g')";

const SQL_HABILITADO_HOY = `
    (v.parqueadero_activo AND (
        NOT EXISTS (
            SELECT 1 FROM vehiculo_dias_parqueadero d WHERE d.vehiculo_id = v.id
        )
        OR EXISTS (
            SELECT 1 FROM vehiculo_dias_parqueadero d
            WHERE d.vehiculo_id = v.id
              AND d.dia_semana = EXTRACT(ISODOW FROM CURRENT_DATE)::int
        )
    ))
`;

const conteoPorTipo = (rows) => rows.reduce((acumulado, fila) => {
    const tipo = fila.tipo || 'carro';
    acumulado[tipo] = Number(fila.count) || 0;
    return acumulado;
}, { carro: 0, moto: 0 });

export const findUnidadForUpdate = async (client) => {
    const { rows } = await client.query(
        `SELECT id, parqueaderos_totales, parqueaderos_carros, parqueaderos_motos
         FROM unidades_residenciales LIMIT 1 FOR UPDATE`
    );
    return rows[0];
};

export const findUnidad = async (client = pool) => {
    const { rows } = await client.query(
        `SELECT id, parqueaderos_totales, parqueaderos_carros, parqueaderos_motos
         FROM unidades_residenciales LIMIT 1`
    );
    return rows[0];
};

export const actualizarCapacidadUnidad = async (capacidad, client = pool) => {
    const { carros, motos } = capacidad;
    const { rows } = await client.query(`
        UPDATE unidades_residenciales
        SET parqueaderos_carros = $1::int,
            parqueaderos_motos = $2::int,
            parqueaderos_totales = $1::int + $2::int
        WHERE id = (SELECT id FROM unidades_residenciales LIMIT 1)
        RETURNING id, parqueaderos_totales, parqueaderos_carros, parqueaderos_motos
    `, [carros, motos]);
    return rows[0];
};

export const contarMovimientosDentroAgrupados = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT
            origen,
            COALESCE(tipo_vehiculo, 'carro') AS tipo,
            ocupa_cupo,
            COUNT(*)::int AS count
        FROM movimientos_parqueadero
        WHERE fecha_salida IS NULL
        GROUP BY origen, COALESCE(tipo_vehiculo, 'carro'), ocupa_cupo
    `);
    return rows;
};

export const contarVisitantesConVehiculoDentroAgrupados = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT
            COALESCE(tipo_vehiculo, 'carro') AS tipo,
            ocupa_cupo,
            COUNT(*)::int AS count
        FROM registros_acceso
        WHERE tiene_vehiculo = TRUE AND fecha_salida_vehiculo IS NULL
        GROUP BY COALESCE(tipo_vehiculo, 'carro'), ocupa_cupo
    `);
    return rows;
};

export const contarActivosHoyPorTipo = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT v.tipo AS tipo, COUNT(*)::int AS count
        FROM vehiculos v
        JOIN usuarios u ON u.id = v.usuario_id
        WHERE v.parqueadero_activo = TRUE
          AND u.activo = TRUE
          AND (
            NOT EXISTS (
                SELECT 1 FROM vehiculo_dias_parqueadero d WHERE d.vehiculo_id = v.id
            )
            OR EXISTS (
                SELECT 1 FROM vehiculo_dias_parqueadero d
                WHERE d.vehiculo_id = v.id
                  AND d.dia_semana = EXTRACT(ISODOW FROM CURRENT_DATE)::int
            )
          )
        GROUP BY v.tipo
    `);
    return conteoPorTipo(rows);
};

export const findVehiculoByPlaca = async (placa, client = pool) => {
    const { rows } = await client.query(`
        SELECT
            v.id,
            v.usuario_id,
            v.placa,
            v.tipo,
            v.color,
            v.parqueadero_activo,
            u.nombre_completo AS propietario_nombre,
            u.casa_apto,
            u.activo AS propietario_activo,
            u.rol AS propietario_rol,
            ${SQL_HABILITADO_HOY} AS habilitado_hoy
        FROM vehiculos v
        JOIN usuarios u ON u.id = v.usuario_id
        WHERE ${PLACA_NORMALIZADA} = $1
        LIMIT 1
    `, [placa]);
    return rows[0];
};

export const findMovimientoActivoByPlaca = async (placa, client = pool) => {
    const { rows } = await client.query(
        'SELECT * FROM movimientos_parqueadero WHERE placa = $1 AND fecha_salida IS NULL LIMIT 1',
        [placa]
    );
    return rows[0];
};

export const findVisitanteVehiculoActivoByPlaca = async (placa, client = pool) => {
    const { rows } = await client.query(`
        SELECT
            r.id,
            r.nombre_visitante,
            r.placa_vehiculo AS placa,
            r.tipo_vehiculo,
            r.fecha_entrada,
            r.motivo,
            r.usuario_visitado_id,
            u.nombre_completo AS propietario_nombre,
            u.casa_apto
        FROM registros_acceso r
        LEFT JOIN usuarios u ON u.id = r.usuario_visitado_id
        WHERE r.tiene_vehiculo = TRUE
          AND r.fecha_salida_vehiculo IS NULL
          AND regexp_replace(upper(btrim(r.placa_vehiculo)), '[[:space:]]', '', 'g') = $1
        LIMIT 1
    `, [placa]);
    return rows[0];
};

export const insertarMovimiento = async (datos, client = pool) => {
    const {
        vehiculo_id,
        usuario_id,
        casa_apto,
        placa,
        tipo_vehiculo,
        ocupa_cupo,
        origen,
        registrado_por,
        observaciones,
    } = datos;

    const { rows } = await client.query(`
        INSERT INTO movimientos_parqueadero
        (vehiculo_id, usuario_id, casa_apto, placa, tipo_vehiculo, ocupa_cupo, origen, registrado_por, observaciones)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
    `, [
        vehiculo_id || null,
        usuario_id || null,
        casa_apto || null,
        placa,
        tipo_vehiculo || 'carro',
        ocupa_cupo !== false,
        origen,
        registrado_por || null,
        observaciones || '',
    ]);
    return rows[0];
};

export const cerrarMovimiento = async (id, client = pool) => {
    const { rows } = await client.query(
        'UPDATE movimientos_parqueadero SET fecha_salida = CURRENT_TIMESTAMP WHERE id = $1 AND fecha_salida IS NULL RETURNING *',
        [id]
    );
    return rows[0];
};

export const cerrarVehiculoVisitante = async (id, client = pool) => {
    // La salida del vehículo desde Parqueadero también cierra la visita.
    const { rows } = await client.query(`
        UPDATE registros_acceso
        SET fecha_salida_vehiculo = COALESCE(fecha_salida_vehiculo, CURRENT_TIMESTAMP),
            fecha_salida = COALESCE(fecha_salida, CURRENT_TIMESTAMP)
        WHERE id = $1
          AND (fecha_salida_vehiculo IS NULL OR fecha_salida IS NULL)
        RETURNING id, placa_vehiculo, tipo_vehiculo, fecha_entrada, fecha_salida, fecha_salida_vehiculo
    `, [id]);
    return rows[0];
};

export const listarVehiculos = async (termino = '', client = pool) => {
    const patron = `%${termino}%`;
    const { rows } = await client.query(`
        SELECT
            v.id,
            v.usuario_id,
            v.placa,
            v.tipo,
            v.color,
            v.parqueadero_activo,
            u.nombre_completo AS propietario_nombre,
            u.casa_apto,
            u.activo AS propietario_activo,
            COALESCE(
                array_agg(d.dia_semana ORDER BY d.dia_semana)
                    FILTER (WHERE d.dia_semana IS NOT NULL),
                '{}'
            ) AS dias_parqueadero
        FROM vehiculos v
        JOIN usuarios u ON u.id = v.usuario_id
        LEFT JOIN vehiculo_dias_parqueadero d ON d.vehiculo_id = v.id
        WHERE u.activo = TRUE
          AND (
            $1 = ''
            OR v.placa ILIKE $2
            OR u.nombre_completo ILIKE $2
            OR u.casa_apto ILIKE $2
          )
        GROUP BY v.id, u.id
        ORDER BY u.casa_apto NULLS LAST, v.placa
    `, [termino, patron]);
    return rows;
};

export const findVehiculoConDias = async (id, client = pool) => {
    const { rows } = await client.query(`
        SELECT
            v.id,
            v.usuario_id,
            v.placa,
            v.tipo,
            v.color,
            v.parqueadero_activo,
            u.nombre_completo AS propietario_nombre,
            u.casa_apto,
            u.activo AS propietario_activo,
            COALESCE(
                array_agg(d.dia_semana ORDER BY d.dia_semana)
                    FILTER (WHERE d.dia_semana IS NOT NULL),
                '{}'
            ) AS dias_parqueadero
        FROM vehiculos v
        JOIN usuarios u ON u.id = v.usuario_id
        LEFT JOIN vehiculo_dias_parqueadero d ON d.vehiculo_id = v.id
        WHERE v.id = $1
        GROUP BY v.id, u.id
    `, [id]);
    return rows[0];
};

export const actualizarParqueaderoActivo = async (id, activo, client = pool) => {
    const { rows } = await client.query(
        'UPDATE vehiculos SET parqueadero_activo = $1 WHERE id = $2 RETURNING id, parqueadero_activo',
        [activo, id]
    );
    return rows[0];
};

export const reemplazarDiasParqueadero = async (vehiculoId, dias, client = pool) => {
    await client.query(
        'DELETE FROM vehiculo_dias_parqueadero WHERE vehiculo_id = $1',
        [vehiculoId]
    );

    if (dias.length === 0) return;

    await client.query(`
        INSERT INTO vehiculo_dias_parqueadero (vehiculo_id, dia_semana)
        SELECT $1, unnest($2::smallint[])
    `, [vehiculoId, dias]);
};

export const listarMovimientosActivos = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT
            m.id,
            m.placa,
            COALESCE(m.tipo_vehiculo, v.tipo, 'carro') AS tipo_vehiculo,
            m.ocupa_cupo,
            m.origen,
            m.fecha_entrada,
            NULL::timestamp without time zone AS fecha_salida,
            m.usuario_id,
            u.nombre_completo AS propietario_nombre,
            m.casa_apto,
            m.registrado_por,
            g.nombre_completo AS registrado_por_nombre,
            m.observaciones
        FROM movimientos_parqueadero m
        LEFT JOIN vehiculos v ON v.id = m.vehiculo_id
        LEFT JOIN usuarios u ON u.id = m.usuario_id
        LEFT JOIN usuarios g ON g.id = m.registrado_por
        WHERE m.fecha_salida IS NULL

        UNION ALL

        SELECT
            r.id,
            r.placa_vehiculo AS placa,
            COALESCE(r.tipo_vehiculo, 'carro') AS tipo_vehiculo,
            r.ocupa_cupo,
            'visitante'::character varying AS origen,
            r.fecha_entrada,
            NULL::timestamp without time zone AS fecha_salida,
            r.usuario_visitado_id AS usuario_id,
            u.nombre_completo AS propietario_nombre,
            u.casa_apto,
            r.conserje_id AS registrado_por,
            g.nombre_completo AS registrado_por_nombre,
            r.observaciones
        FROM registros_acceso r
        LEFT JOIN usuarios u ON u.id = r.usuario_visitado_id
        LEFT JOIN usuarios g ON g.id = r.conserje_id
        WHERE r.tiene_vehiculo = TRUE
          AND r.fecha_salida_vehiculo IS NULL

        ORDER BY fecha_entrada DESC
    `);
    return rows;
};

export const listarHistorial = async (limite = 100, client = pool) => {
    const { rows } = await client.query(`
        SELECT * FROM (
            SELECT
                m.id,
                m.placa,
                COALESCE(m.tipo_vehiculo, v.tipo, 'carro') AS tipo_vehiculo,
                m.ocupa_cupo,
                m.origen,
                m.fecha_entrada,
                m.fecha_salida,
                m.usuario_id,
                u.nombre_completo AS propietario_nombre,
                m.casa_apto,
                m.observaciones
            FROM movimientos_parqueadero m
            LEFT JOIN vehiculos v ON v.id = m.vehiculo_id
            LEFT JOIN usuarios u ON u.id = m.usuario_id
            WHERE m.fecha_salida IS NOT NULL

            UNION ALL

            SELECT
                r.id,
                r.placa_vehiculo AS placa,
                COALESCE(r.tipo_vehiculo, 'carro') AS tipo_vehiculo,
                r.ocupa_cupo,
                'visitante'::character varying AS origen,
                r.fecha_entrada,
                r.fecha_salida_vehiculo AS fecha_salida,
                r.usuario_visitado_id AS usuario_id,
                u.nombre_completo AS propietario_nombre,
                u.casa_apto,
                r.observaciones
            FROM registros_acceso r
            LEFT JOIN usuarios u ON u.id = r.usuario_visitado_id
            WHERE r.tiene_vehiculo = TRUE
              AND r.fecha_salida_vehiculo IS NOT NULL
        ) historial
        ORDER BY fecha_entrada DESC
        LIMIT $1
    `, [limite]);
    return rows;
};
