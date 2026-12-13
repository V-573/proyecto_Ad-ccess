export const RELACIONES_FAMILIARES = [
    'Hijo(a)',
    'Padre',
    'Madre',
    'Hermano(a)',
    'Esposo(a)',
    'Sobrino(a)',
    'Abuelo(a)',
    'Nieto(a)',
    'Tío(a)',
    'Cuñado(a)',
    'Amigo(a)',
    'Otro'
];

export const normalizarRelacion = (valor) => {
    if (!valor || typeof valor !== 'string') return '';
    const limpio = valor.trim();
    if (!limpio) return '';
    const canonica = RELACIONES_FAMILIARES.find(
        (r) => r.toLowerCase() === limpio.toLowerCase()
    );
    if (canonica) return canonica;

    const mapa = {
        'hijo': 'Hijo(a)',
        'hija': 'Hijo(a)',
        'hijo/a': 'Hijo(a)',
        'hermano': 'Hermano(a)',
        'hermana': 'Hermano(a)',
        'esposo': 'Esposo(a)',
        'esposa': 'Esposo(a)',
        'conyuge': 'Esposo(a)',
        'cónyuge': 'Esposo(a)',
        'sobrino': 'Sobrino(a)',
        'sobrina': 'Sobrino(a)',
        'abuelo': 'Abuelo(a)',
        'abuela': 'Abuelo(a)',
        'nieto': 'Nieto(a)',
        'nieta': 'Nieto(a)',
        'tio': 'Tío(a)',
        'tío': 'Tío(a)',
        'tia': 'Tío(a)',
        'tía': 'Tío(a)',
        'cunado': 'Cuñado(a)',
        'cunada': 'Cuñado(a)',
        'cuñado': 'Cuñado(a)',
        'cuñada': 'Cuñado(a)',
        'amigo': 'Amigo(a)',
        'amiga': 'Amigo(a)'
    };

    return mapa[limpio.toLowerCase()] || 'Otro';
};
