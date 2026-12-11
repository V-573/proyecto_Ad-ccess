import clienteAxios from './axios';

export const obtenerEstado = () =>
    clienteAxios.get('/parqueadero/estado');

export const listarMovimientos = (estado = 'activos', limite) =>
    clienteAxios.get('/parqueadero/movimientos', {
        params: { estado, ...(limite ? { limite } : {}) },
    });

export const listarVehiculos = (q) =>
    clienteAxios.get('/parqueadero/vehiculos', {
        params: q ? { q } : undefined,
    });

export const registrarEntrada = (datos) =>
    clienteAxios.post('/parqueadero/entrada', datos);

export const registrarSalida = (datos) =>
    clienteAxios.post('/parqueadero/salida', datos);

export const actualizarCapacidad = (datos) =>
    clienteAxios.patch('/parqueadero/capacidad', datos);

export const actualizarRotacion = (vehiculoId, datos) =>
    clienteAxios.patch(`/parqueadero/vehiculos/${vehiculoId}/rotacion`, datos);
