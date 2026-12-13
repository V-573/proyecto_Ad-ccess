import * as AccesoService from '../services/accesoService.js';
import * as UsuarioService from '../services/usuarioService.js';
import { AppError } from '../errors/AppError.js';

export const entrada = async (req, res, next) => {
    try {
        const nuevoRegistro = await AccesoService.registrarEntrada(req.body, req.usuario.id);
        res.status(201).json(nuevoRegistro);
    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }
        res.status(500).json({ error: "Error al registrar entrada" });
    }
};

export const salida = async (req, res, next) => {
    try {
        const { id } = req.params;
        const registro = await AccesoService.registrarSalida(id);

        res.json({ mensaje: "Salida registrada con éxito", registro });
    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }
        console.error(error);
        res.status(500).json({ error: "Error interno al procesar salida" });
    }
};

export const buscarPropietario = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.json([]);

        const propietarios = await UsuarioService.buscarPropietarioPorFiltro(q);
        res.json(propietarios);
    } catch (error) {
        res.status(500).json({ error: "Error en la búsqueda" });
    }
};

export const obtenerResumenInicio = async (req, res) => {
    try {
        const presentes = await AccesoService.obtenerPresentes();
        res.json({
            total_presentes: presentes.length,
            visitantes: presentes
        });
    } catch (error) {
        res.status(500).json({ error: "Error al obtener resumen" });
    }
};

export const consultarEstadoParqueadero = async (req, res) => {
    try {
        const estado = await AccesoService.obtenerEstadoParqueadero();
        res.json(estado);
    } catch (error) {
        res.status(500).json({ error: "Error al consultar parqueadero" });
    }
};

export const obtenerHistorial = async (req, res) => {
    try {
        const historial = await AccesoService.listarHistorialVisitantes();
        res.json(historial);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener el historial" });
    }
};

export const obtenerVisitantesActivos = async (req, res) => {
    try {
        const activos = await AccesoService.listarActivos();
        res.json(activos);
    } catch (error) {
        console.error("DETALLE DEL ERROR EN EL SERVIDOR:", error);
        res.status(500).json({ error: "Error al obtener visitantes de la tabla registros_acceso" });
    }
};

export const obtenerListaGestion = async (req, res) => {
    try {
        const datos = await AccesoService.listarVisitantesActivos();
        res.json(datos);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener lista" });
    }
};
