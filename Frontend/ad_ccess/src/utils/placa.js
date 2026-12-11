export const normalizarPlaca = (placa) => (placa || '').toUpperCase().replace(/\s+/g, '').trim();
