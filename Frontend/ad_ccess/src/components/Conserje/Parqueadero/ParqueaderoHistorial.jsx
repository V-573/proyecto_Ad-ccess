import Paginacion from '../../Paginacion';
import { ETIQUETAS_ORIGEN, ETIQUETAS_TIPO, formatearFecha } from '../../../hooks/useParqueadero';

const ParqueaderoHistorial = ({ pagHistorial }) => (
    <>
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
                    {pagHistorial.datosPagina.length > 0 ? (
                        pagHistorial.datosPagina.map((m) => (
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
                                <td>{formatearFecha(m.fecha_salida)}</td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6" className="parqueadero-vacio">
                                No hay movimientos en el historial.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>

        <Paginacion
            paginaActual={pagHistorial.paginaActual}
            totalPaginas={pagHistorial.totalPaginas}
            totalRegistros={pagHistorial.totalRegistros}
            indiceInicio={pagHistorial.indiceInicio}
            indiceFin={pagHistorial.indiceFin}
            paginasVisibles={pagHistorial.paginasVisibles}
            irAPagina={pagHistorial.irAPagina}
            anterior={pagHistorial.anterior}
            siguiente={pagHistorial.siguiente}
            etiqueta="movimientos"
        />
    </>
);

export default ParqueaderoHistorial;
