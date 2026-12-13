import bcrypt from 'bcryptjs';
import pool from './src/config/db.js';

const ESPERA_MS = 2000;
const INTENTOS_MAXIMOS = 30;

const esperarEsquema = async () => {
    for (let intento = 1; intento <= INTENTOS_MAXIMOS; intento += 1) {
        try {
            await pool.query('SELECT 1 FROM usuarios LIMIT 1');
            return;
        } catch (error) {
            if (intento === INTENTOS_MAXIMOS) throw error;
            console.log(`Base de datos aún no disponible (intento ${intento}/${INTENTOS_MAXIMOS})...`);
            await new Promise((resolve) => setTimeout(resolve, ESPERA_MS));
        }
    }
};

const crearAdminInicial = async () => {
    await esperarEsquema();

    const { rows: admins } = await pool.query(
        "SELECT id FROM usuarios WHERE rol = 'admin' LIMIT 1"
    );

    if (admins.length > 0) {
        console.log('Ya existe un administrador. No se crea uno nuevo.');
        return;
    }

    const email = (process.env.ADMIN_EMAIL || '').trim();
    const password = process.env.ADMIN_PASSWORD || '';
    const nombre = (process.env.ADMIN_NOMBRE || 'Administrador').trim();
    const identificacion = (process.env.ADMIN_IDENTIFICACION || '99999999').trim();

    if (!email || !password) {
        throw new Error(
            'Define ADMIN_EMAIL y ADMIN_PASSWORD en el archivo .env para crear el administrador inicial.'
        );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
        `INSERT INTO usuarios
        (nombre_completo, identificacion, email, password, rol)
        VALUES ($1, $2, $3, $4, 'admin')`,
        [nombre, identificacion, email, hashedPassword]
    );

    console.log('Administrador inicial creado correctamente.');
    console.log(`Email: ${email}`);
    console.log('Cambia la contraseña después del primer inicio de sesión.');
};

try {
    await crearAdminInicial();
} catch (error) {
    console.error('Error al crear el administrador inicial:', error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}
