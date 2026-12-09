import pool from '../config/db.js';

export const findByUsuarioId = async (usuarioId, client = pool) => {
    const { rows } = await client.query(
        'SELECT * FROM vehiculos WHERE usuario_id = $1',
        [usuarioId]
    );
    return rows;
};

export const create = async (datos, client = pool) => {
    const { usuario_id, placa, tipo, color } = datos;

    await client.query(
        'INSERT INTO vehiculos (usuario_id, placa, tipo, color) VALUES ($1, $2, $3, $4)',
        [usuario_id, placa, tipo, color]
    );
};

export const update = async (datos, client = pool) => {
    const { id, usuario_id, placa, tipo, color } = datos;

    await client.query(
        'UPDATE vehiculos SET placa = $1, tipo = $2, color = $3 WHERE id = $4 AND usuario_id = $5',
        [placa, tipo, color, id, usuario_id]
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
