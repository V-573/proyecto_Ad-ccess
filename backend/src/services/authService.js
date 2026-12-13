import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import * as UsuarioRepository from '../repositories/usuarioRepository.js';
import * as UnidadRepository from '../repositories/unidadRepository.js';
import { AppError } from '../errors/AppError.js';

dotenv.config();

/**
 * Genera un token JWT para un usuario
 * @param {Object} usuario - Objeto con id y rol del usuario
 * @returns {string} Token firmado
 */
export const generarToken = (usuario) => {
    return jwt.sign(
        {
            id: usuario.id,
            rol: usuario.rol
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '8h' // El token expira en 8 horas
        }
    );
};

/**
 * Compara una contraseña en texto plano con un hash de la base de datos
 * @param {string} password - Contraseña enviada por el usuario
 * @param {string} hash - Hash guardado en la BD
 * @returns {Promise<boolean>}
 */
export const compararPassword = async (password, hash) => {
    return await bcrypt.compare(password, hash);
};

/**
 * Encripta una contraseña
 * @param {string} password - Contraseña en texto plano
 * @returns {Promise<string>} Contraseña encriptada (hash)
 */
export const encriptarPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

/**
 * Valida credenciales y devuelve el token y los datos públicos del usuario.
 */
export const iniciarSesion = async (email, password) => {
    const usuario = await UsuarioRepository.findByEmail(email);

    if (!usuario) {
        throw new AppError('CORREO_NO_EXISTE', 400, 'El correo no existe');
    }

    if (!usuario.activo) {
        throw new AppError('USUARIO_DESACTIVADO', 403, 'Usuario desactivado');
    }

    const esValido = await compararPassword(password, usuario.password);
    if (!esValido) {
        throw new AppError('PASSWORD_INCORRECTO', 400, 'Contraseña incorrecta');
    }

    const unidad = await UnidadRepository.findFirst();

    return {
        token: generarToken(usuario),
        usuario: {
            id: usuario.id,
            nombre: usuario.nombre_completo,
            rol: usuario.rol,
        },
        requiereConfiguracion: !unidad,
    };
};
