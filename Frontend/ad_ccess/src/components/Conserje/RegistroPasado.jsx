import React, { useEffect, useState } from 'react';
import axios from 'axios';
import usePaginacion from '../../hooks/usePaginacion';
import Paginacion from '../Paginacion';
import { etiquetaMotivo } from '../../utils/motivosVisita';

const ETIQUETAS_ORIGEN = {
    visitante: 'Visita',
    propietario: 'Propietario',
    externo: 'Externo',
};

const formatearFecha = (fecha) => (
    fecha ? new Date(fecha).toLocaleString() : null
);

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
            <h2 className="historial-titulo">Historial de Ingresos y Salidas</h2>
            <div className="historial-tabla-scroll">
                <table className="historial-tabla">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Origen</th>
                            <th>Vehículo</th>
                            <th>Destino</th>
                            <th>Entrada</th>
                            <th>Salida</th>
                        </tr>
                    </thead>
                    <tbody>
                        {historialPagina.length > 0 ? (
                            historialPagina.map(v => (
                                <tr key={`${v.fuente}-${v.id}`}>
                                    <td>
                                        <strong>{v.nombre_visitante}</strong>
                                        {v.identificacion_visitante && (
                                            <span className="historial-sub">{v.identificacion_visitante}</span>
                                        )}
                                    </td>
                                    <td>
                                        <strong>{ETIQUETAS_ORIGEN[v.origen] || v.origen}</strong>
                                        {v.motivo && (
                                            <span className="historial-sub">{etiquetaMotivo(v.motivo)}</span>
                                        )}
                                    </td>
                                    <td>
                                        {v.placa_vehiculo ? (
                                            <>
                                                <span className="historial-placa">{v.placa_vehiculo}</span>
                                                {v.tipo_vehiculo && (
                                                    <span className="historial-sub">
                                                        {v.tipo_vehiculo === 'moto' ? 'Moto' : 'Carro'}
                                                        {v.ocupa_cupo === false ? ' · sin cupo' : ''}
                                                    </span>
                                                )}
                                            </>
                                        ) : 'Peatón'}
                                    </td>
                                    <td>
                                        {v.casa_apto ? (
                                            <>
                                                Apto {v.casa_apto}
                                                {v.visitado_nombre && (
                                                    <span className="historial-sub">{v.visitado_nombre}</span>
                                                )}
                                            </>
                                        ) : (v.visitado_nombre || 'Administración')}
                                    </td>
                                    <td>{formatearFecha(v.fecha_entrada)}</td>
                                    <td>
                                        {v.fecha_salida ? (
                                            formatearFecha(v.fecha_salida)
                                        ) : (
                                            <span className="historial-en-edificio">
                                                {v.origen === 'visitante' ? 'En conjunto' : 'Dentro'}
                                            </span>
                                        )}
                                        {v.origen === 'visitante' && v.placa_vehiculo && (
                                            <span className="historial-sub">
                                                Vehículo: {v.fecha_salida_vehiculo
                                                    ? formatearFecha(v.fecha_salida_vehiculo)
                                                    : 'Dentro'}
                                            </span>
                                        )}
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
