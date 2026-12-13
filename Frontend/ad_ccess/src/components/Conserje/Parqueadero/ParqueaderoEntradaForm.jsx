import { ETIQUETAS_ESTADO, MENSAJE_SIN_CUPO } from '../../../hooks/useParqueadero';

const ParqueaderoEntradaForm = ({
    placa,
    setPlaca,
    tipoVehiculo,
    setTipoVehiculo,
    observaciones,
    setObservaciones,
    propietario,
    busquedaPropietario,
    resultadosPropietarios,
    vehiculoDetectado,
    esExterno,
    tipoSeleccionadoOcupaCupo,
    sinCupoParaRegistro,
    guardando,
    onSubmit,
    onBuscarPropietarios,
    onSeleccionarPropietario,
    onLimpiarPropietario,
}) => (
    <section className="parqueadero-card">
        <h3>Registrar movimiento</h3>
        <form className="parqueadero-form" onSubmit={onSubmit}>
            <label htmlFor="parqueadero-placa">Placa</label>
            <input
                id="parqueadero-placa"
                type="text"
                className="parqueadero-input parqueadero-input--placa"
                placeholder="ABC123"
                value={placa}
                onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                maxLength={20}
                required
            />

            {vehiculoDetectado && (
                <div className="parqueadero-detectado">
                    <strong>{vehiculoDetectado.propietario_nombre}</strong>
                    <span>Apto {vehiculoDetectado.casa_apto || '—'}</span>
                    <span className={`parqueadero-estado parqueadero-estado--${vehiculoDetectado.estado_parqueadero}`}>
                        {ETIQUETAS_ESTADO[vehiculoDetectado.estado_parqueadero]}
                    </span>
                </div>
            )}

            {esExterno && (
                <div className="parqueadero-externo">
                    <p className="parqueadero-nota">
                        Placa no registrada. Se ingresará como vehículo externo y requiere un propietario activo.
                    </p>
                    <label htmlFor="parqueadero-tipo">Tipo de vehículo</label>
                    <select
                        id="parqueadero-tipo"
                        className="parqueadero-input"
                        value={tipoVehiculo}
                        onChange={(e) => setTipoVehiculo(e.target.value)}
                    >
                        <option value="carro">Carro</option>
                        <option value="moto">Moto</option>
                    </select>
                    {tipoVehiculo === 'moto' && !tipoSeleccionadoOcupaCupo && (
                        <p className="parqueadero-nota">
                            La unidad no tiene parqueadero de motos: se registrará el ingreso con moto sin ocupar cupo de parqueadero.
                        </p>
                    )}
                    <label htmlFor="parqueadero-propietario">Apartamento o propietario</label>
                    <input
                        id="parqueadero-propietario"
                        type="text"
                        className="parqueadero-input"
                        placeholder="Buscar por casa o nombre..."
                        value={busquedaPropietario}
                        onChange={(e) => onBuscarPropietarios(e.target.value)}
                    />

                    {resultadosPropietarios.length > 0 && (
                        <ul className="parqueadero-resultados">
                            {resultadosPropietarios.map((p) => (
                                <li key={p.id}>
                                    <button type="button" onClick={() => onSeleccionarPropietario(p)}>
                                        Apto {p.casa_apto || '—'} · {p.nombre_completo}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    {propietario && (
                        <div className="parqueadero-seleccionado">
                            Relacionado con Apto {propietario.casa_apto || '—'} · {propietario.nombre_completo}
                            <button type="button" className="parqueadero-limpiar" onClick={onLimpiarPropietario}>
                                Cambiar
                            </button>
                        </div>
                    )}
                </div>
            )}

            <label htmlFor="parqueadero-observaciones">Observaciones (opcional)</label>
            <input
                id="parqueadero-observaciones"
                type="text"
                className="parqueadero-input"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
            />

            {sinCupoParaRegistro && (
                <div className="parqueadero-aviso parqueadero-aviso--error" role="alert">
                    {MENSAJE_SIN_CUPO}
                </div>
            )}

            <button
                type="submit"
                className="parqueadero-btn-primario"
                disabled={guardando || sinCupoParaRegistro}
            >
                Registrar entrada
            </button>
        </form>
    </section>
);

export default ParqueaderoEntradaForm;
