import { useEffect, useState } from 'react';
import clienteAxios from '../api/axios';
import usePaginacion from '../hooks/usePaginacion';
import Paginacion from './Paginacion';

const Visitantes = () => {
    const [visitantes, setVisitantes] = useState([]);

    const {
        paginaActual,
        totalPaginas,
        totalRegistros,
        indiceInicio,
        indiceFin,
        datosPagina: visitantesPagina,
        paginasVisibles,
        irAPagina,
        anterior,
        siguiente,
    } = usePaginacion(visitantes);

    useEffect(() => {
        const obtenerVisitantes = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await clienteAxios.get('/acceso/lista-gestion', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setVisitantes(res.data);
            } catch (error) {
                console.error("Error al obtener visitantes activos", error.response?.data || error);
            }
        };
        obtenerVisitantes();
    }, []);

    return (
        <div className="table-wrapper">
            <h2 className="section-title">Visitantes actualmente en el conjunto</h2>
            <table className="tabla-usuarios tabla-usuarios--visitantes">
                <thead>
                    <tr className="tabla-encabezado">
                        <th>Nombre</th>
                        <th>Identificación</th>
                        <th>Apartamento</th>
                        <th>Vehículo</th>
                        <th>Hora Entrada</th>
                    </tr>
                </thead>
                <tbody>
                    {visitantesPagina.length > 0 ? (
                        visitantesPagina.map(v => {
                            const conVehiculo = v.tiene_vehiculo || Boolean(v.placa_vehiculo);

                            return (
                                <tr key={`${v.fuente || 'registro_acceso'}-${v.id}`} className="fila">
                                    <td>
                                        {v.nombre_visitante}
                                        {v.fuente === 'movimiento_parqueadero' && (
                                            <span className="visitantes-sub">
                                                {v.origen === 'propietario' ? 'Vehículo de propietario' : 'Vehículo externo'}
                                            </span>
                                        )}
                                    </td>
                                    <td>{v.identificacion_visitante || '—'}</td>
                                    <td>
                                        {v.casa_apto ? `Apto ${v.casa_apto}` : (v.visitado_nombre || 'Administración')}
                                        {v.casa_apto && v.visitado_nombre && (
                                            <span className="visitantes-sub">{v.visitado_nombre}</span>
                                        )}
                                    </td>
                                    <td>
                                        {conVehiculo ? (
                                            <>
                                                <span className="visitantes-placa-tag">{v.placa_vehiculo || 'Vehículo'}</span>
                                                {v.tipo_vehiculo && (
                                                    <span className="visitantes-sub">
                                                        {v.tipo_vehiculo === 'moto' ? 'Moto' : 'Carro'}
                                                        {v.ocupa_cupo === false ? ' · sin cupo' : ''}
                                                    </span>
                                                )}
                                            </>
                                        ) : 'Peatón'}
                                    </td>
                                    <td>{v.fecha_entrada ? new Date(v.fecha_entrada).toLocaleString() : 'Sin fecha'}</td>
                                </tr>
                            );
                        })
                    ) : (
                        <tr>
                            <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                                No hay visitantes activos
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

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
                etiqueta="visitantes"
            />
        </div>
    );
};

export default Visitantes;
