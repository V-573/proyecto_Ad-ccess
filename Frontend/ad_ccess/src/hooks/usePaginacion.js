import { useMemo, useState } from 'react';

const calcularPaginasVisibles = (paginaActual, totalPaginas) => {
    if (totalPaginas <= 7) {
        return Array.from({ length: totalPaginas }, (_, i) => i + 1);
    }

    const inicio = Math.max(1, Math.min(paginaActual - 2, totalPaginas - 4));
    return Array.from({ length: 5 }, (_, i) => inicio + i);
};

/**
 * Paginación en cliente para listas que el backend devuelve completas.
 * La página mostrada siempre se ajusta al total actual de registros,
 * sin necesidad de sincronizarla con un efecto.
 */
const usePaginacion = (items, porPagina = 10) => {
    const [paginaEstado, setPaginaEstado] = useState(1);

    const lista = Array.isArray(items) ? items : [];
    const totalRegistros = lista.length;
    const totalPaginas = Math.max(1, Math.ceil(totalRegistros / porPagina));
    const paginaActual = Math.min(Math.max(1, paginaEstado), totalPaginas);

    const indiceInicio = (paginaActual - 1) * porPagina;
    const indiceFin = Math.min(indiceInicio + porPagina, totalRegistros);
    const datosPagina = lista.slice(indiceInicio, indiceFin);

    const paginasVisibles = useMemo(
        () => calcularPaginasVisibles(paginaActual, totalPaginas),
        [paginaActual, totalPaginas]
    );

    const irAPagina = (pagina) => {
        setPaginaEstado(Math.min(Math.max(1, pagina), totalPaginas));
    };

    const anterior = () => {
        setPaginaEstado(Math.max(1, paginaActual - 1));
    };

    const siguiente = () => {
        setPaginaEstado(Math.min(totalPaginas, paginaActual + 1));
    };

    const reiniciar = () => setPaginaEstado(1);

    return {
        paginaActual,
        totalPaginas,
        totalRegistros,
        indiceInicio,
        indiceFin,
        datosPagina,
        paginasVisibles,
        irAPagina,
        anterior,
        siguiente,
        reiniciar,
    };
};

export default usePaginacion;
