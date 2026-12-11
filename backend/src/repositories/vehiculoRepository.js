import pool from '../config/db.js';
import { normalizarPlaca } from '../utils/placa.js';

export const findByUsuarioId = async (usuarioId, client = pool) => {
    const { rows } = await client.query(`
        SELECT
            v.*,
            COALESCE(
                array_agg(d.dia_semana ORDER BY d.dia_semana)
                    FILTER (WHERE d.dia_semana IS NOT NULL),
                '{}'
            ) AS dias_parqueadero
        FROM vehiculos v
        LEFT JOIN vehiculo_dias_parqueadero d ON d.vehiculo_id = v.id
        WHERE v.usuario_id = $1
        GROUP BY v.id
        ORDER BY v.id
    `, [usuarioId]);
    return rows;
};

export const existsByPlaca = async (placa, excludeId = null, client = pool) => {
    const query = excludeId
        ? `SELECT id FROM vehiculos
           WHERE regexp_replace(upper(btrim(placa)), '[[:space:]]', '', 'g') = $1
             AND id <> $2`
        : `SELECT id FROM vehiculos
           WHERE regexp_replace(upper(btrim(placa)), '[[:space:]]', '', 'g') = $1`;
    const values = excludeId ? [placa, excludeId] : [placa];

    const { rows } = await client.query(query, values);
    return rows.length > 0;
};

export const create = async (datos, client = pool) => {
    const { usuario_id, placa, tipo, color } = datos;

    await client.query(
        'INSERT INTO vehiculos (usuario_id, placa, tipo, color) VALUES ($1, $2, $3, $4)',
        [usuario_id, normalizarPlaca(placa), tipo, color]
    );
};

export const update = async (datos, client = pool) => {
    const { id, usuario_id, placa, tipo, color } = datos;

    await client.query(
        'UPDATE vehiculos SET placa = $1, tipo = $2, color = $3 WHERE id = $4 AND usuario_id = $5',
        [normalizarPlaca(placa), tipo, color, id, usuario_id]
    );
};

export const deleteExcept = async (usuarioId, ids, client = pool) => {
    await client.query(
        'DELETE FROM vehiculos WHERE usuario_id = $1 AND id <> ALL($2::int[])',
        [usuarioId, ids]
    );
};

export const deleteAll = async (usuarioId, client = pool) => {
    await client.query('DELETE FROM vehiculos WHERE usuario_id = $1', [usuarioId]);
};

export const countByTipo = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT
            COALESCE(SUM(CASE WHEN tipo = 'carro' THEN 1 ELSE 0 END), 0)::int AS carros,
            COALESCE(SUM(CASE WHEN tipo = 'moto' THEN 1 ELSE 0 END), 0)::int AS motos,
            COUNT(*)::int AS total
        FROM vehiculos v
        JOIN usuarios u ON u.id = v.usuario_id
        WHERE u.rol = 'propietario' AND u.activo = true
    `);
    return rows[0] || { carros: 0, motos: 0, total: 0 };
};
