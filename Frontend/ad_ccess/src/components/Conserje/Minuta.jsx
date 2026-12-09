import React, { useState, useEffect, useMemo } from 'react';
import clienteAxios from '../../api/axios';

const REGISTROS_POR_PAGINA = 10;

const Minuta = () => {
    const [registros, setRegistros] = useState([]);
    const [nuevaNovedad, setNuevaNovedad] = useState('');
    const [cargando, setCargando] = useState(true);
    const [paginaActual, setPaginaActual] = useState(1);

    // 1. Obtener el rol del usuario actual
    const userRaw = localStorage.getItem('usuario');
    const user = userRaw ? JSON.parse(userRaw) : null;
    const esAdmin = user?.rol?.toLowerCase() === 'admin';

    // Obtener los registros de la minuta
    const obtenerMinuta = async () => {
        try {
            const token = localStorage.getItem('token');
            const respuesta = await clienteAxios.get('/minuta', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRegistros(respuesta.data);
        } catch (error) {
            console.error("Error al obtener minuta:", error);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        obtenerMinuta();
    }, []);

    // 2. Paginación (en el cliente, porque el endpoint devuelve todos los registros)
    const totalPaginas = Math.max(1, Math.ceil(registros.length / REGISTROS_POR_PAGINA));
    const indiceInicio = (paginaActual - 1) * REGISTROS_POR_PAGINA;
    const registrosPagina = registros.slice(indiceInicio, indiceInicio + REGISTROS_POR_PAGINA);
    const indiceFin = Math.min(indiceInicio + REGISTROS_POR_PAGINA, registros.length);

    // Si la lista se reduce, evitamos quedar en una página inexistente
    useEffect(() => {
        if (paginaActual > totalPaginas) {
            setPaginaActual(totalPaginas);
        }
    }, [paginaActual, totalPaginas]);

    // Ventana de botones de página para que no se desborde cuando hay muchas
    const paginasVisibles = useMemo(() => {
        if (totalPaginas <= 7) {
            return Array.from({ length: totalPaginas }, (_, i) => i + 1);
        }
        const inicio = Math.max(1, Math.min(paginaActual - 2, totalPaginas - 4));
        return Array.from({ length: 5 }, (_, i) => inicio + i);
    }, [paginaActual, totalPaginas]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!nuevaNovedad.trim()) return;

        try {
            const token = localStorage.getItem('token');
            await clienteAxios.post('/minuta',
                {
                    descripcion: nuevaNovedad,
                    categoria: 'General', // Valor por defecto
                    importancia: 'NORMAL'  // Valor por defecto
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNuevaNovedad('');
            setPaginaActual(1);
            await obtenerMinuta();
            alert("Novedad registrada");
        } catch {
            alert("Error al registrar");
        }
    };

    return (
        <div className="minuta-container">
            <h2 className="section-title">Libro de Minutas Digital</h2>

            {/* Formulario para nuevo registro (solo conserjes) */}
            {!esAdmin && (
                <div className="noticia-card">
                    <form className="minuta-form" onSubmit={handleSubmit}>
                        <textarea
                            className="minuta-textarea"
                            placeholder="Escribe aquí la novedad, entrega de turno o incidencia..."
                            value={nuevaNovedad}
                            onChange={(e) => setNuevaNovedad(e.target.value)}
                        />
                        <div className="minuta-form-actions">
                            <button type="submit" className="btn btn--primary">
                                <i className="ph ph-paper-plane-tilt"></i> Registrar Novedad
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tabla de registros */}
            <div className="table-wrapper">
                <table className="tabla-usuarios minuta-table">
                    <thead>
                        <tr className="tabla-encabezado">
                            <th>Fecha/Hora</th>
                            <th>Conserje</th>
                            <th>Descripción</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cargando ? (
                            <tr>
                                <td colSpan="3" className="tabla-vacia">Cargando minuta...</td>
                            </tr>
                        ) : registrosPagina.length > 0 ? (
                            registrosPagina.map((reg) => (
                                <tr key={reg.id} className="fila">
                                    <td style={{ whiteSpace: 'nowrap' }}>
                                        {new Date(reg.fecha).toLocaleString()}
                                    </td>
                                    <td><strong>{reg.nombre_conserje}</strong></td>
                                    <td className="minuta-descripcion">{reg.descripcion}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="3" className="tabla-vacia">No hay registros en la minuta.</td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {!cargando && registros.length > 0 && (
                    <div className="paginacion">
                        <span className="paginacion-info">
                            Mostrando {indiceInicio + 1}–{indiceFin} de {registros.length}
                        </span>
                        <div className="paginacion-controles">
                            <button
                                type="button"
                                className="paginacion-btn"
                                onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                                disabled={paginaActual === 1}
                            >
                                Anterior
                            </button>
                            {paginasVisibles.map((numero) => (
                                <button
                                    type="button"
                                    key={numero}
                                    className={`paginacion-btn ${numero === paginaActual ? 'activo' : ''}`}
                                    onClick={() => setPaginaActual(numero)}
                                >
                                    {numero}
                                </button>
                            ))}
                            <button
                                type="button"
                                className="paginacion-btn"
                                onClick={() => setPaginaActual((p) => Math.min(totalPaginas, p + 1))}
                                disabled={paginaActual === totalPaginas}
                            >
                                Siguiente
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Minuta;
