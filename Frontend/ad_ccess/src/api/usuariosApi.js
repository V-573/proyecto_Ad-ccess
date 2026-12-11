import clienteAxios from './axios';

export const login = (credenciales) =>
    clienteAxios.post('/auth/login', credenciales);

export const configurarInicial = (data) =>
    clienteAxios.post('/auth/configuracion-inicial', data);

export const listarUsuarios = () =>
    clienteAxios.get('/auth/usuarios');

export const obtenerUsuario = (id) =>
    clienteAxios.get(`/auth/usuario/${id}`);

export const registrarUsuario = (data) =>
    clienteAxios.post('/auth/registro-admin', data);

export const actualizarUsuario = (id, data) =>
    clienteAxios.put(`/auth/usuario/${id}`, data);

export const desactivarUsuario = (id) =>
    clienteAxios.delete(`/auth/usuario/${id}`);
