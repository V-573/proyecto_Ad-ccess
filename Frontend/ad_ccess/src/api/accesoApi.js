import clienteAxios from './axios';

export const obtenerEstadoParqueadero = () =>
    clienteAxios.get('/acceso/estado-parqueadero');

export const listarGestion = () =>
    clienteAxios.get('/acceso/lista-gestion');

export const registrarEntrada = (datos) =>
    clienteAxios.post('/acceso/entrada', datos);

export const registrarSalida = (id) =>
    clienteAxios.put(`/acceso/salida/${id}`, {});

export const buscarPropietario = (termino) =>
    clienteAxios.get('/acceso/buscar-propietario', { params: { q: termino } });

export const obtenerResumenInicio = () =>
    clienteAxios.get('/acceso/resumen-inicio');

export const obtenerHistorial = () =>
    clienteAxios.get('/acceso/historial');
