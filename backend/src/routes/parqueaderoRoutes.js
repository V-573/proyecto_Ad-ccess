import express from 'express';
import * as ParqueaderoController from '../controllers/parqueaderoController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get(
    '/estado',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    ParqueaderoController.obtenerEstado
);

router.get(
    '/vehiculos',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    ParqueaderoController.listarVehiculos
);

router.get(
    '/movimientos',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    ParqueaderoController.listarMovimientos
);

router.post(
    '/entrada',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    ParqueaderoController.registrarEntrada
);

router.post(
    '/salida',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    ParqueaderoController.registrarSalida
);

router.patch(
    '/capacidad',
    verificarToken,
    permitirRoles('admin'),
    ParqueaderoController.actualizarCapacidad
);

router.patch(
    '/vehiculos/:id',
    verificarToken,
    permitirRoles('admin'),
    ParqueaderoController.actualizarVehiculo
);

export default router;
