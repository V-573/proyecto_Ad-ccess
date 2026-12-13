import Paginacion from '../../Paginacion';
import { ETIQUETAS_ORIGEN, ETIQUETAS_TIPO, formatearFecha } from '../../../hooks/useParqueadero';

const ParqueaderoMovimientosTable = ({ movimientos, pagMovimientos, guardando, onRegistrarSalida }) => (
    <section className="parqueadero-card">
        <h3>Vehículos dentro ({movimientos.length})</h3>
        <div className="parqueadero-tabla-scroll">
            <table className="parqueadero-tabla">
                <thead>
                    <tr>
                        <th>Placa</th>
                        <th>Tipo</th>
                        <th>Origen</th>
                        <th>Propietario / Casa</th>
                        <th>Entrada</th>
                        <th>Salida</th>
                    </tr>
                </thead>
                <tbody>
                    {pagMovimientos.datosPagina.length > 0 ? (
                        pagMovimientos.datosPagina.map((m) => (
                            <tr key={`${m.origen}-${m.id}`}>
                                <td><strong>{m.placa}</strong></td>
                                <td>
                                    {ETIQUETAS_TIPO[m.tipo_vehiculo] || m.tipo_vehiculo || '—'}
                                    {m.ocupa_cupo === false && (
                                        <span className="parqueadero-casa">Sin ocupar cupo</span>
                                    )}
                                </td>
                                <td>
                                    <span className={`parqueadero-origen parqueadero-origen--${m.origen}`}>
                                        {ETIQUETAS_ORIGEN[m.origen] || m.origen}
                                    </span>
                                </td>
                                <td>
                                    {m.propietario_nombre || '—'}
                                    <span className="parqueadero-casa">Apto {m.casa_apto || '—'}</span>
                                </td>
                                <td>{formatearFecha(m.fecha_entrada)}</td>
                                <td>
                                    <button
                                        type="button"
                                        className="parqueadero-btn-salida"
                                        onClick={() => onRegistrarSalida(m.placa)}
                                        disabled={guardando}
                                    >
                                        Salida
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6" className="parqueadero-vacio">
                                No hay vehículos dentro en este momento.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>

        <Paginacion
            paginaActual={pagMovimientos.paginaActual}
            totalPaginas={pagMovimientos.totalPaginas}
            totalRegistros={pagMovimientos.totalRegistros}
            indiceInicio={pagMovimientos.indiceInicio}
            indiceFin={pagMovimientos.indiceFin}
            paginasVisibles={pagMovimientos.paginasVisibles}
            irAPagina={pagMovimientos.irAPagina}
            anterior={pagMovimientos.anterior}
            siguiente={pagMovimientos.siguiente}
            etiqueta="vehículos"
        />
    </section>
);

export default ParqueaderoMovimientosTable;
