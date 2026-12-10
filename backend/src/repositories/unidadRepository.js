import pool from '../config/db.js';

export const findFirst = async (client = pool) => {
    const { rows } = await client.query(
        'SELECT id, admin_id FROM unidades_residenciales LIMIT 1'
    );
    return rows[0];
};

export const create = async (datos, client = pool) => {
    const { nombre, num_casas, parqueaderos_totales, admin_id } = datos;

    await client.query(
        'INSERT INTO unidades_residenciales (nombre, num_casas, parqueaderos_totales, admin_id) VALUES ($1, $2, $3, $4)',
        [nombre, num_casas, parqueaderos_totales, admin_id]
    );
};
