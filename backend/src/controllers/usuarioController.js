import * as UsuarioService from '../services/usuarioService.js';
import { AppError } from '../errors/AppError.js';

// --- OBTENER TODOS LOS USUARIOS ---
export const obtenerUsuarios = async (req, res) => {
    try {
        const usuarios = await UsuarioService.listarTodos();
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener los usuarios" });
    }
};

// --- REGISTRAR USUARIO (ADMIN REGISTRA OTROS) ---
export const registrarAdmin = async (req, res, next) => {
    try {
        await UsuarioService.crearUsuarioCompleto(req.body, req.files);
        res.status(201).json({ message: "Usuario registrado con éxito" });
    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }
        res.status(500).json({ error: "Error al registrar usuario" });
    }
};

// --- DETALLE DE USUARIO ---
export const obtenerDetalleUsuario = async (req, res) => {
    try {
        const usuario = await UsuarioService.obtenerPorIdCompleto(req.params.id);
        if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
        res.json(usuario);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener detalle" });
    }
};

// --- DESACTIVAR USUARIO (BAJA LÓGICA) ---
export const desactivarUsuario = async (req, res, next) => {
    try {
        await UsuarioService.desactivar(req.params.id);
        res.json({ mensaje: "Usuario desactivado correctamente" });
    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }
        res.status(500).json({ error: "Error al desactivar" });
    }
};

// --- ACTUALIZAR USUARIO ---
export const actualizarUsuario = async (req, res, next) => {
    try {
        await UsuarioService.actualizar(req.params.id, req.body, req.files);
        res.json({ mensaje: "Usuario actualizado" });
    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }
        res.status(500).json({ error: "Error al actualizar" });
    }
};
