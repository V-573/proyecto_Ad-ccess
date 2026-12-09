import React, { useState, useEffect } from 'react';
import clienteAxios from '../../api/axios';
import usePaginacion from '../../hooks/usePaginacion';
import Paginacion from '../Paginacion';

const Minuta = () => {
    const [registros, setRegistros] = useState([]);
    const [nuevaNovedad, setNuevaNovedad] = useState('');
    const [cargando, setCargando] = useState(true);

    // 1. Obtener el rol del usuario actual
    const userRaw = localStorage.getItem('usuario');
    const user = userRaw ? JSON.parse(userRaw) : null;
    const esAdmin = user?.rol?.toLowerCase() === 'admin';

    const {
        paginaActual,
        totalPaginas,
        totalRegistros,
        indiceInicio,
        indiceFin,
        datosPagina: registrosPagina,
        paginasVisibles,
        irAPagina,
        anterior,
        siguiente,
        reiniciar,
    } = usePaginacion(registros);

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
            reiniciar();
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

                {!cargando && (
                    <Paginacion
                        paginaActual={paginaActual}
                        totalPaginas={totalPaginas}
                        totalRegistros={totalRegistros}
                        indiceInicio={indiceInicio}
                        indiceFin={indiceFin}
                        paginasVisibles={paginasVisibles}
                        irAPagina={irAPagina}
                        anterior={anterior}
                        siguiente={siguiente}
                        etiqueta="registros"
                    />
                )}
            </div>
        </div>
    );
};

export default Minuta;
