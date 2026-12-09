import React from 'react';

const Paginacion = ({
    paginaActual,
    totalPaginas,
    totalRegistros,
    indiceInicio,
    indiceFin,
    paginasVisibles,
    irAPagina,
    anterior,
    siguiente,
    etiqueta = 'registros',
}) => {
    if (totalRegistros === 0) return null;

    const mostrarControles = totalPaginas > 1;

    return (
        <div className="paginacion" aria-label="Paginación">
            <span className="paginacion-info">
                Mostrando {indiceInicio + 1}–{indiceFin} de {totalRegistros} {etiqueta}
            </span>

            {mostrarControles && (
                <div className="paginacion-controles">
                    <button
                        type="button"
                        className="paginacion-btn"
                        onClick={anterior}
                        disabled={paginaActual === 1}
                    >
                        Anterior
                    </button>

                    {paginasVisibles.map((numero) => (
                        <button
                            type="button"
                            key={numero}
                            className={`paginacion-btn ${numero === paginaActual ? 'activo' : ''}`}
                            onClick={() => irAPagina(numero)}
                            aria-current={numero === paginaActual ? 'page' : undefined}
                        >
                            {numero}
                        </button>
                    ))}

                    <button
                        type="button"
                        className="paginacion-btn"
                        onClick={siguiente}
                        disabled={paginaActual === totalPaginas}
                    >
                        Siguiente
                    </button>
                </div>
            )}
        </div>
    );
};

export default Paginacion;
