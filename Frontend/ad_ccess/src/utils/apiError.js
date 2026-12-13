export const getApiErrorMessage = (error, fallback = 'Ocurrió un error. Intenta de nuevo.') => {
    const status = error?.response?.status;
    const backendMessage = error?.response?.data?.error;

    if (typeof backendMessage === 'string' && backendMessage.trim()) {
        return backendMessage;
    }

    if (status === 400) return 'Solicitud inválida. Verifica los datos e intenta de nuevo.';
    if (status === 401) return 'Sesión expirada o no autorizada. Inicia sesión de nuevo.';
    if (status === 403) return 'No tienes permisos para realizar esta acción.';
    if (status === 404) return 'No se encontró la información solicitada.';
    if (status === 409) return 'No se pudo completar la operación por un conflicto de datos.';

    return fallback;
};
