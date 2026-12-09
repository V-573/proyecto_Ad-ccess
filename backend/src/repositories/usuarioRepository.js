import pool from '../config/db.js';

export const findByEmail = async (email, client = pool) => {
    const { rows } = await client.query(
        'SELECT * FROM usuarios WHERE email = $1',
        [email.trim()]
    );
    return rows[0];
};

export const findAll = async (client = pool) => {
    const { rows } = await client.query(
        'SELECT id, nombre_completo, email, rol, foto, fecha_creacion FROM usuarios ORDER BY id ASC'
    );
    return rows;
};

export const findById = async (id, client = pool) => {
    const { rows } = await client.query(
        'SELECT id, nombre_completo, identificacion, email, telefono, rol, foto, casa_apto, fecha_creacion FROM usuarios WHERE id = $1',
        [id]
    );
    return rows[0];
};

export const existsByCasa = async (casa, excludeId = null, client = pool) => {
    const query = excludeId
        ? 'SELECT id FROM usuarios WHERE casa_apto = $1 AND id <> $2'
        : 'SELECT id FROM usuarios WHERE casa_apto = $1';
    const values = excludeId ? [casa, excludeId] : [casa];

    const { rows } = await client.query(query, values);
    return rows.length > 0;
};

export const create = async (datos, client = pool) => {
    const {
        nombre_completo,
        identificacion,
        email,
        telefono,
        password,
        rol,
        foto,
        casa_apto,
    } = datos;

    const { rows } = await client.query(
        `INSERT INTO usuarios
        (nombre_completo, identificacion, email, telefono, password, rol, foto, casa_apto)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [nombre_completo, identificacion, email, telefono, password, rol, foto, casa_apto]
    );
    return rows[0];
};

export const update = async (id, datos, client = pool) => {
    const {
        nombre_completo,
        email,
        telefono,
        rol,
        casa_apto,
        identificacion,
        foto,
    } = datos;

    await client.query(
        `UPDATE usuarios
        SET nombre_completo = $1, email = $2, telefono = $3, rol = $4,
            casa_apto = $5, identificacion = $6, foto = $7
        WHERE id = $8`,
        [nombre_completo, email, telefono, rol, casa_apto, identificacion, foto, id]
    );
};

export const updateConfiguracion = async (id, datos, client = pool) => {
    const { nombre_completo, identificacion, email, telefono, password, foto } = datos;

    await client.query(
        'UPDATE usuarios SET nombre_completo = $1, identificacion = $2, email = $3, telefono = $4, password = $5, foto = $6 WHERE id = $7',
        [nombre_completo, identificacion, email, telefono, password, foto, id]
    );
};

export const remove = async (id, client = pool) => {
    const { rows, rowCount } = await client.query(
        'DELETE FROM usuarios WHERE id = $1 RETURNING *',
        [id]
    );
    return rowCount > 0 ? rows[0] : null;
};

export const searchPropietarios = async (termino, client = pool) => {
    const { rows } = await client.query(
        `SELECT id, nombre_completo, casa_apto
        FROM usuarios
        WHERE (casa_apto ILIKE $1 OR nombre_completo ILIKE $1)
        AND rol = 'propietario'
        LIMIT 10`,
        [`%${termino}%`]
    );
    return rows;
};
