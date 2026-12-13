import * as ParqueaderoService from '../services/parqueaderoService.js';
import { AppError } from '../errors/AppError.js';

const manejarError = (error, res, next, mensaje) => {
    if (error instanceof AppError) {
        return next(error);
    }

    console.error(error);
    return res.status(500).json({ error: mensaje });
};

export const obtenerEstado = async (req, res, next) => {
    try {
        const estado = await ParqueaderoService.obtenerEstadoParqueadero();
        res.json(estado);
    } catch (error) {
        manejarError(error, res, next, 'Error al consultar el parqueadero');
    }
};

export const listarVehiculos = async (req, res, next) => {
    try {
        const vehiculos = await ParqueaderoService.listarVehiculos(req.query.q || '');
        res.json(vehiculos);
    } catch (error) {
        manejarError(error, res, next, 'Error al listar los vehículos');
    }
};

export const listarMovimientos = async (req, res, next) => {
    try {
        const movimientos = await ParqueaderoService.listarMovimientos(
            req.query.estado || 'activos',
            req.query.limite
        );
        res.json(movimientos);
    } catch (error) {
        manejarError(error, res, next, 'Error al listar los movimientos');
    }
};

export const registrarEntrada = async (req, res, next) => {
    try {
        const resultado = await ParqueaderoService.registrarEntrada(req.body, req.usuario.id);
        res.status(201).json(resultado);
    } catch (error) {
        manejarError(error, res, next, 'Error al registrar la entrada');
    }
};

export const registrarSalida = async (req, res, next) => {
    try {
        const resultado = await ParqueaderoService.registrarSalida(req.body.placa);
        res.json(resultado);
    } catch (error) {
        manejarError(error, res, next, 'Error al registrar la salida');
    }
};

export const actualizarVehiculo = async (req, res, next) => {
    try {
        const vehiculo = await ParqueaderoService.actualizarVehiculo(req.params.id, req.body);
        res.json(vehiculo);
    } catch (error) {
        manejarError(error, res, next, 'Error al actualizar el vehículo');
    }
};

export const actualizarCapacidad = async (req, res, next) => {
    try {
        const resultado = await ParqueaderoService.actualizarCapacidad(req.body);
        res.json(resultado);
    } catch (error) {
        manejarError(error, res, next, 'Error al actualizar la capacidad del parqueadero');
    }
};
