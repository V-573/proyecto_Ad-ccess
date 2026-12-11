import { LogOut } from 'lucide-react';
import { etiquetaMotivo, claseMotivo } from '../../../utils/motivosVisita';
import Paginacion from '../../Paginacion';

const VisitantesTable = ({
    visitantes,
    visitantesPagina,
    totalRegistros,
    indiceInicio,
    indiceFin,
    paginaActual,
    totalPaginas,
    paginasVisibles,
    irAPagina,
    anterior,
    siguiente,
    onRegistrarSalida,
}) => (
                <div className="visitantes-tabla-card">
                    <h3 className="visitantes-card-title">
                        Visitantes y vehículos dentro ({visitantes.length})
                    </h3>
                    <div className="visitantes-tabla-scroll">
                        <table className="visitantes-tabla">
                            <thead>
                                <tr>
                                    <th>Visitante</th>
                                    <th>Tipo</th>
                                    <th>Destino</th>
                                    <th>Vehículo</th>
                                    <th style={{ textAlign: 'center' }}>Salida</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visitantesPagina.length > 0 ? (
                                    visitantesPagina.map(v => (
                                        <tr key={`${v.fuente || 'registro_acceso'}-${v.id}`}>
                                            <td>
                                                <div className="visitantes-nombre">{v.nombre_visitante}</div>
                                                <div className="visitantes-sub">
                                                    {v.identificacion_visitante || (v.origen === 'externo' ? 'Vehículo externo' : 'Vehículo registrado')}
                                                </div>
                                            </td>
                                            <td>
                                                {v.fuente === 'movimiento_parqueadero' ? (
                                                    <span className={`visitantes-tipo visitantes-tipo--${v.origen}`}>
                                                        {v.origen === 'propietario' ? 'Propietario' : 'Externo'}
                                                    </span>
                                                ) : (
                                                    <span className={`visitantes-tipo ${claseMotivo(v.motivo)}`}>
                                                        {etiquetaMotivo(v.motivo)}
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                <div>{v.casa_apto ? `Apto ${v.casa_apto}` : (v.visitado_nombre || 'Administración')}</div>
                                                {v.casa_apto && <div className="visitantes-sub">{v.visitado_nombre}</div>}
                                            </td>
                                            <td>
                                                {v.tiene_vehiculo ? (
                                                    <>
                                                        <span className="visitantes-placa-tag">{v.placa_vehiculo}</span>
                                                        {v.tipo_vehiculo && (
                                                            <div className="visitantes-sub">
                                                                {v.tipo_vehiculo === 'moto' ? 'Moto' : 'Carro'}
                                                                {v.ocupa_cupo === false ? ' · sin cupo' : ''}
                                                            </div>
                                                        )}
                                                    </>
                                                ) : '—'}
                                            </td>
                                            <td style={{ textAlign: 'center' }}>
                                                <button
                                                    onClick={() => onRegistrarSalida(v)}
                                                    className="visitantes-btn-salida"
                                                    title="Marcar Salida"
                                                >
                                                    <LogOut size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="tabla-vacia">
                                            No hay visitantes registrados en este momento.
                                        </td>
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
                        etiqueta="visitantes"
                    />
                </div>
);

export default VisitantesTable;
