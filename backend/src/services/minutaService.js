import * as MinutaRepository from '../repositories/minutaRepository.js';
import { AppError } from '../errors/AppError.js';

export const listarMinuta = async () => {
    return MinutaRepository.findAll();
};

export const crearRegistro = async ({ descripcion, categoria, importancia, usuarioId }) => {
    if (!descripcion) {
        throw new AppError('DESCRIPCION_REQUERIDA', 400, 'La descripción es obligatoria');
    }

    return MinutaRepository.create({
        descripcion,
        usuarioId,
        categoria: categoria || 'General',
        importancia: importancia || 'NORMAL',
    });
};
