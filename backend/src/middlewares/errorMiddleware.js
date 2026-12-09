import { AppError } from '../errors/AppError.js';

/**
 * Manejo centralizado de errores.
 * Los AppError responden con su status y mensaje.
 * Cualquier error no controlado se registra y responde 500 genérico.
 */
export const errorMiddleware = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof AppError) {
        return res.status(err.status).json({ error: err.message });
    }

    console.error('Error no controlado:', err);
    return res.status(500).json({ error: 'Error interno del servidor' });
};
