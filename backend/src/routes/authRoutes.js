import express from 'express';
import { login, configurarInicial } from '../controllers/authController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';
import { upload } from '../config/multer.js';

const router = express.Router();

// Definición de campos para Multer (reutilizable)
const uploadCampos = upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'fotosFamiliares', maxCount: 10 }
]);

router.post('/login', login);

router.post('/configuracion-inicial', verificarToken, permitirRoles('admin'), uploadCampos, configurarInicial);

export default router;
