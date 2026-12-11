export const formatearFechaHora = (fecha) => {
    if (!fecha) return null;
    return new Date(fecha).toLocaleString();
};

export const formatearHora = (fecha) => {
    if (!fecha) return null;
    return new Date(fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};
