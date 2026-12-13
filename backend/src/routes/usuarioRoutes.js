import express from 'express';
import {
    registrarAdmin,
    obtenerUsuarios,
    obtenerDetalleUsuario,
    desactivarUsuario,
    actualizarUsuario
} from '../controllers/usuarioController.js';
import { verificarToken, permitirRoles, permitirAdminOPropio } from '../middlewares/authMiddleware.js';
import { upload } from '../config/multer.js';

const router = express.Router();

// Definición de campos para Multer (reutilizable)
const uploadCampos = upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'fotosFamiliares', maxCount: 10 }
]);

router.get('/usuarios', verificarToken, permitirRoles('admin'), obtenerUsuarios);

router.post('/registro-admin', verificarToken, permitirRoles('admin'), uploadCampos, registrarAdmin);

router.get('/usuario/:id', verificarToken, permitirAdminOPropio, obtenerDetalleUsuario);

router.put('/usuario/:id', verificarToken, permitirRoles('admin'), uploadCampos, actualizarUsuario);

router.delete('/usuario/:id', verificarToken, permitirRoles('admin'), desactivarUsuario);

export default router;
