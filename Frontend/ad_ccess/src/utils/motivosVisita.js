const ETIQUETAS_MOTIVO = {
    personal: 'Visita personal',
    trabajador: 'Trabajador',
    domicilio: 'Domicilio',
    mantenimiento: 'Mantenimiento',
    administracion: 'Administración',
};

export const etiquetaMotivo = (motivo) => ETIQUETAS_MOTIVO[motivo] || '—';

export const claseMotivo = (motivo) =>
    ETIQUETAS_MOTIVO[motivo] ? `visitantes-tipo--${motivo}` : 'visitantes-tipo--otro';
