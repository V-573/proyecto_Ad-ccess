import * as MinutaService from '../services/minutaService.js';
import { AppError } from '../errors/AppError.js';

export const obtenerMinuta = async (req, res) => {
    try {
        const minuta = await MinutaService.listarMinuta();
        res.json(minuta);
    } catch (error) {
        console.error("Error al obtener minuta:", error);
        res.status(500).json({ error: "Error al obtener la minuta" });
    }
};

export const crearRegistroMinuta = async (req, res, next) => {
    const { descripcion, categoria, importancia } = req.body;

    try {
        const registro = await MinutaService.crearRegistro({
            descripcion,
            categoria,
            importancia,
            usuarioId: req.usuario.id,
        });

        res.status(201).json({ mensaje: "Registro guardado", registro });
    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }

        console.error("Error al insertar en minuta:", error);
        res.status(500).json({ error: "Error al guardar el registro" });
    }
};
