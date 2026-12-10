import React, { useEffect, useState } from 'react';
import axios from 'axios';
import usePaginacion from '../../hooks/usePaginacion';
import Paginacion from '../Paginacion';
import { etiquetaMotivo, claseMotivo } from '../../utils/motivosVisita';

const RegistroPasado = () => {
    const [historial, setHistorial] = useState([]);

    const {
        paginaActual,
        totalPaginas,
        totalRegistros,
        indiceInicio,
        indiceFin,
        datosPagina: historialPagina,
        paginasVisibles,
        irAPagina,
        anterior,
        siguiente,
    } = usePaginacion(historial);

    useEffect(() => {
        const fetchHistorial = async () => {
            try {
                const token = localStorage.getItem('token');

                const res = await axios.get('http://localhost:4000/api/acceso/historial', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setHistorial(res.data);
            } catch (error) {
                console.error("Error al cargar el historial:", error.response?.data || error.message);
                if (error.response?.status === 401) {
                    alert("Sesión expirada o no autorizada. Por favor, inicia sesión de nuevo.");
                }
            }
        };
        fetchHistorial();
    }, []);

    return (
        <div className="historial-container">
            <h2 className="historial-titulo">Historial de Visitas (Registro Pasado)</h2>
            <div className="historial-tabla-scroll">
                <table className="historial-tabla">
                    <thead>
                        <tr>
                            <th>Visitante</th>
                            <th>Tipo</th>
                            <th>Vehículo</th>
                            <th>Apto Visitado</th>
                            <th>Entrada</th>
                            <th>Salida</th>
                        </tr>
                    </thead>
                    <tbody>
                        {historialPagina.length > 0 ? (
                            historialPagina.map(v => (
                                <tr key={v.id}>
                                    <td>
                                        <strong>{v.nombre_visitante}</strong>
                                        <span className="historial-sub">{v.identificacion_visitante}</span>
                                    </td>
                                    <td>
                                        <span className={`visitantes-tipo ${claseMotivo(v.motivo)}`}>
                                            {etiquetaMotivo(v.motivo)}
                                        </span>
                                    </td>
                                    <td>
                                        {v.placa_vehiculo ? (
                                            <span className="historial-placa">{v.placa_vehiculo}</span>
                                        ) : 'Peatón'}
                                    </td>
                                    <td>
                                        Apto {v.casa_apto}
                                        <span className="historial-sub">{v.visitado_nombre}</span>
                                    </td>
                                    <td>{new Date(v.fecha_entrada).toLocaleString()}</td>
                                    <td>
                                        {v.fecha_salida
                                            ? new Date(v.fecha_salida).toLocaleString()
                                            : <span className="historial-en-edificio">En Edificio</span>}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="tabla-vacia">No hay registros disponibles</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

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
        </div>
    );
};

export default RegistroPasado;
