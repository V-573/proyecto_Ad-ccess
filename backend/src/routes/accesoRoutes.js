import express from 'express';
import * as accesoController from '../controllers/accesoController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = express.Router();

// --- RUTAS DE REGISTRO ---

// Registrar entrada de visitante
router.post('/entrada',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    accesoController.entrada
);

// Registrar salida de visitante
router.put('/salida/:id',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    accesoController.salida
);

// --- RUTAS DE CONSULTA Y ESTADO ---

// Estado del parqueadero
router.get('/estado-parqueadero',
    verificarToken,
    permitirRoles('admin', 'conserje', 'propietario'),
    accesoController.consultarEstadoParqueadero
);

// Historial completo de movimientos
router.get('/historial',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    accesoController.obtenerHistorial
);

// Buscador de propietarios/residentes (para el formulario de entrada)
router.get('/buscar-propietario',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    accesoController.buscarPropietario
);

// --- RUTAS DE VISTA (DASHBOARD) ---

// Resumen rápido para tarjetas del dashboard (Inicio)
router.get('/resumen-inicio',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    accesoController.obtenerResumenInicio
);

// Lista de gestión para la pantalla de VISITANTES
router.get('/lista-gestion',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    accesoController.obtenerListaGestion
);

// Visitantes activos (versión reducida)
router.get('/activos',
    verificarToken,
    permitirRoles('admin', 'conserje'),
    accesoController.obtenerVisitantesActivos
);

export default router;
