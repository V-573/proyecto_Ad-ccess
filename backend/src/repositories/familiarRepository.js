import pool from '../config/db.js';

export const findByUsuarioId = async (usuarioId, client = pool) => {
    const { rows } = await client.query(
        'SELECT * FROM familiares WHERE usuario_id = $1',
        [usuarioId]
    );
    return rows;
};

export const create = async (datos, client = pool) => {
    const { usuario_id, nombre, identificacion, relacion, foto } = datos;

    await client.query(
        'INSERT INTO familiares (usuario_id, nombre, identificacion, relacion, foto) VALUES ($1, $2, $3, $4, $5)',
        [usuario_id, nombre, identificacion, relacion, foto]
    );
};

export const update = async (datos, client = pool) => {
    const { id, usuario_id, nombre, identificacion, relacion, foto } = datos;

    await client.query(
        'UPDATE familiares SET nombre = $1, identificacion = $2, relacion = $3, foto = $4 WHERE id = $5 AND usuario_id = $6',
        [nombre, identificacion, relacion, foto, id, usuario_id]
    );
};

export const deleteExcept = async (usuarioId, ids, client = pool) => {
    await client.query(
        'DELETE FROM familiares WHERE usuario_id = $1 AND id <> ALL($2::int[])',
        [usuarioId, ids]
    );
};

export const deleteAll = async (usuarioId, client = pool) => {
    await client.query('DELETE FROM familiares WHERE usuario_id = $1', [usuarioId]);
};
