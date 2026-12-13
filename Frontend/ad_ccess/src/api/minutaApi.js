import clienteAxios from './axios';

export const listarMinuta = () =>
    clienteAxios.get('/minuta');

export const registrarNovedad = (datos) =>
    clienteAxios.post('/minuta', datos);
