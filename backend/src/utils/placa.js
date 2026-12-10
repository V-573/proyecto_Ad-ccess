/**
 * Normaliza una placa para comparar y guardar:
 * mayúsculas, sin espacios externos ni internos.
 */
export const normalizarPlaca = (placa) => {
    if (typeof placa !== 'string') return '';
    return placa.toUpperCase().replace(/\s+/g, '').trim();
};
