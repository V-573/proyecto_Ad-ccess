import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, LogIn, Clock, Home } from 'lucide-react';

const InicioConserje = () => {
    const [resumen, setResumen] = useState({ total_presentes: 0, visitantes: [] });
    const [loading, setLoading] = useState(true);

    const cargarResumen = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:4000/api/acceso/resumen-inicio', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setResumen(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error al cargar resumen", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarResumen();
        // Recargar cada 5 minutos automáticamente
        const interval = setInterval(cargarResumen, 300000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div className="pantalla-visitantes-container">Cargando resumen...</div>;

    return (
        <div className="inicio-conserje">
            <h1 className="inicio-conserje-titulo">Panel de Control - Conserjería</h1>

            {/* Tarjetas de Resumen Rápido */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="stat-label">Visitantes en Sitio</p>
                        <p className="stat-value">{resumen.total_presentes}</p>
                    </div>
                </div>
            </div>

            {/* Tabla de Personas que no han salido */}
            <div className="panel-card">
                <div className="panel-card-header">
                    <h2 className="panel-card-title">
                        <LogIn size={18} color="#34d399" />
                        Visitantes actualmente en la unidad
                    </h2>
                    <span className="badge-live">En tiempo real</span>
                </div>

                <div className="inicio-tabla-scroll">
                    <table className="inicio-tabla">
                        <thead>
                            <tr>
                                <th>Visitante</th>
                                <th>Destino / Apto</th>
                                <th>Motivo</th>
                                <th>Hora Ingreso</th>
                            </tr>
                        </thead>
                        <tbody>
                            {resumen.visitantes.length > 0 ? (
                                resumen.visitantes.map((v) => (
                                    <tr key={v.id}>
                                        <td>
                                            <div className="inicio-visitante-nombre">{v.nombre_visitante}</div>
                                            <div className="inicio-visitante-id">{v.identificacion_visitante}</div>
                                        </td>
                                        <td>
                                            <div className="inicio-destino">
                                                <Home size={14} /> {v.casa_apto}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`inicio-motivo ${v.motivo === 'trabajador' ? 'inicio-motivo--trabajador' : 'inicio-motivo--otro'}`}>
                                                {(v.motivo || 'otro').toUpperCase()}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="inicio-hora">
                                                <Clock size={14} />
                                                {new Date(v.fecha_entrada).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="tabla-vacia">
                                        No hay visitantes registrados en este momento.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default InicioConserje;
