import pool from '../config/db.js';

/**
 * Ejecuta una función dentro de una transacción.
 * El callback recibe el client y debe usarlo en todas las consultas.
 */
export const withTransaction = async (callback) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        const resultado = await callback(client);
        await client.query('COMMIT');
        return resultado;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};
