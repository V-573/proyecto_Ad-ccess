import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');
// Deriva la URL del servidor (para /uploads) desde la base de la API.
export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, '');

const clienteAxios = axios.create({
    baseURL: API_BASE_URL,
});

clienteAxios.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers = config.headers || {};
        if (!config.headers.Authorization) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

export const urlArchivo = (ruta) => {
    if (!ruta) return '';
    if (/^https?:\/\//i.test(ruta)) return ruta;
    const normalizada = ruta.startsWith('/') ? ruta : `/${ruta}`;
    return `${API_ORIGIN}${normalizada}`;
};

export default clienteAxios;
