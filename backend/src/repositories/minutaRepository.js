import pool from '../config/db.js';

const SELECT_MINUTA = `
    SELECT m.id, m.descripcion, m.fecha, m.categoria, m.importancia,
           u.nombre_completo AS nombre_conserje
    FROM public.minuta m
    JOIN public.usuarios u ON m.conserje_id = u.id
    ORDER BY m.fecha DESC
`;

export const findAll = async (client = pool) => {
    const { rows } = await client.query(SELECT_MINUTA);
    return rows;
};

export const create = async ({ descripcion, usuarioId, categoria, importancia }, client = pool) => {
    const query = `
        INSERT INTO public.minuta (descripcion, conserje_id, categoria, importancia)
        VALUES ($1, $2, $3, $4)
        RETURNING *`;

    const values = [descripcion, usuarioId, categoria, importancia];
    const { rows } = await client.query(query, values);
    return rows[0];
};
