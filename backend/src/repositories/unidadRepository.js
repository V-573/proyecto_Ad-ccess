import pool from '../config/db.js';

export const findFirst = async (client = pool) => {
    const { rows } = await client.query(
        'SELECT id, admin_id FROM unidades_residenciales LIMIT 1'
    );
    return rows[0];
};

export const findFirstDetalle = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT id, nombre, num_casas, parqueaderos_totales, parqueaderos_carros, parqueaderos_motos, admin_id
        FROM unidades_residenciales
        LIMIT 1
    `);
    return rows[0];
};

export const findFirstForUpdate = async (client = pool) => {
    const { rows } = await client.query(`
        SELECT id, nombre, num_casas, parqueaderos_totales, parqueaderos_carros, parqueaderos_motos, admin_id
        FROM unidades_residenciales
        ORDER BY id
        LIMIT 1
        FOR UPDATE
    `);
    return rows[0];
};

export const create = async (datos, client = pool) => {
    const {
        nombre,
        num_casas,
        parqueaderos_carros,
        parqueaderos_motos,
        parqueaderos_totales,
        admin_id,
    } = datos;

    await client.query(
        `INSERT INTO unidades_residenciales
        (nombre, num_casas, parqueaderos_totales, parqueaderos_carros, parqueaderos_motos, admin_id)
        VALUES ($1, $2, $3, $4, $5, $6)`,
        [
            nombre,
            num_casas,
            parqueaderos_totales,
            parqueaderos_carros,
            parqueaderos_motos,
            admin_id,
        ]
    );
};
