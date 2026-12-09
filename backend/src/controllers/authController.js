import * as AuthService from '../services/authService.js';
import * as UsuarioService from '../services/usuarioService.js';
import { AppError } from '../errors/AppError.js';

// --- LOGIN ---
export const login = async (req, res, next) => {
    const { email, password } = req.body;

    try {
        const resultado = await AuthService.iniciarSesion(email, password);
        res.json(resultado);
    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }
        res.status(500).json({ error: "Error en el servidor" });
    }
};

// --- CONFIGURACIÓN INICIAL ---
export const configurarInicial = async (req, res) => {
    try {
        await UsuarioService.completarConfiguracion(req.body, req.files, req.usuario.id);
        res.json({ mensaje: "Configuración inicial completada con éxito" });
    } catch (error) {
        res.status(500).json({ error: "Error al guardar la configuración" });
    }
};
