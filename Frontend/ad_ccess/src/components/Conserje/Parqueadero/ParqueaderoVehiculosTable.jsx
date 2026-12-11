import Paginacion from '../../Paginacion';
import { DIAS, ETIQUETAS_ESTADO, ETIQUETAS_TIPO, diasVehiculo } from '../../../hooks/useParqueadero';

const ParqueaderoVehiculosTable = ({
    esAdmin,
    vehiculosFiltrados,
    pagVehiculos,
    busquedaVehiculos,
    setBusquedaVehiculos,
    guardando,
    onActualizarVehiculo,
    onAlternarDia,
    onAlternarActivo,
}) => (
    <>
        <div className="parqueadero-filtro">
            <input
                type="text"
                className="parqueadero-input"
                placeholder="Filtrar por placa, propietario o casa..."
                value={busquedaVehiculos}
                onChange={(e) => setBusquedaVehiculos(e.target.value)}
            />
        </div>

        <div className="parqueadero-tabla-scroll">
            <table className="parqueadero-tabla">
                <thead>
                    <tr>
                        <th>Placa</th>
                        <th>Tipo</th>
                        <th>Propietario</th>
                        <th>Casa</th>
                        <th>Estado</th>
                        <th>Turno</th>
                        {esAdmin && <th>Activo</th>}
                    </tr>
                </thead>
                <tbody>
                    {pagVehiculos.datosPagina.length > 0 ? (
                        pagVehiculos.datosPagina.map((v) => (
                            <tr key={v.id}>
                                <td><strong>{v.placa}</strong></td>
                                <td>{ETIQUETAS_TIPO[v.tipo] || v.tipo || '—'}</td>
                                <td>{v.propietario_nombre}</td>
                                <td>{v.casa_apto || '—'}</td>
                                <td>
                                    <span className={`parqueadero-estado parqueadero-estado--${v.estado_parqueadero}`}>
                                        {ETIQUETAS_ESTADO[v.estado_parqueadero]}
                                    </span>
                                    {!v.propietario_activo && (
                                        <span className="parqueadero-casa">Propietario desactivado</span>
                                    )}
                                </td>
                                <td>
                                    <div className="parqueadero-dias">
                                        {esAdmin && (
                                            <button
                                                type="button"
                                                className={`parqueadero-dia ${v.dias_parqueadero.length === 0 ? 'activo' : ''}`}
                                                onClick={() => onActualizarVehiculo(v, { dias: [] })}
                                                disabled={guardando}
                                                title="Todos los días"
                                            >
                                                Todos
                                            </button>
                                        )}
                                        {DIAS.map((dia) => (
                                            <button
                                                key={dia.valor}
                                                type="button"
                                                className={`parqueadero-dia ${diasVehiculo(v).includes(dia.valor) ? 'activo' : ''}`}
                                                onClick={() => esAdmin && onAlternarDia(v, dia.valor)}
                                                disabled={!esAdmin || guardando}
                                                title={esAdmin ? `Día ${dia.valor}` : 'Solo el administrador puede cambiar el turno'}
                                            >
                                                {dia.label}
                                            </button>
                                        ))}
                                    </div>
                                </td>
                                {esAdmin && (
                                    <td>
                                        <label className="parqueadero-switch">
                                            <input
                                                type="checkbox"
                                                checked={v.parqueadero_activo}
                                                onChange={() => onAlternarActivo(v)}
                                                disabled={guardando}
                                            />
                                            <span>{v.parqueadero_activo ? 'Sí' : 'No'}</span>
                                        </label>
                                    </td>
                                )}
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={esAdmin ? 7 : 6} className="parqueadero-vacio">
                                No hay vehículos que coincidan con el filtro.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>

        <Paginacion
            paginaActual={pagVehiculos.paginaActual}
            totalPaginas={pagVehiculos.totalPaginas}
            totalRegistros={pagVehiculos.totalRegistros}
            indiceInicio={pagVehiculos.indiceInicio}
            indiceFin={pagVehiculos.indiceFin}
            paginasVisibles={pagVehiculos.paginasVisibles}
            irAPagina={pagVehiculos.irAPagina}
            anterior={pagVehiculos.anterior}
            siguiente={pagVehiculos.siguiente}
            etiqueta="vehículos"
        />
    </>
);

export default ParqueaderoVehiculosTable;
