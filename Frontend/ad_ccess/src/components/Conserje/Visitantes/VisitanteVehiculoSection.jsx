const VisitanteVehiculoSection = ({
    nuevoVisitante,
    tipoOcupaCupo,
    sinCupo,
    sinCupoVehiculo,
    onChange,
}) => (
    <section className="visitantes-form-seccion">
        <p className="visitantes-seccion-titulo">Vehículo</p>
        <div className="visitantes-vehiculo">
            <label className="visitantes-checkbox">
                <input
                    type="checkbox"
                    disabled={sinCupoVehiculo}
                    checked={nuevoVisitante.tiene_vehiculo}
                    onChange={(e) => onChange('tiene_vehiculo', e.target.checked)}
                />
                <span>¿Ingresa con vehículo?</span>
                {sinCupoVehiculo && <span className="visitantes-chip-alerta">Sin cupo</span>}
            </label>

            {nuevoVisitante.tiene_vehiculo ? (
                <div className="visitantes-vehiculo-campos">
                    <label className="visitantes-campo">
                        <span className="visitantes-label">Tipo</span>
                        <select
                            className="visitantes-input"
                            value={nuevoVisitante.tipo_vehiculo}
                            onChange={e => onChange('tipo_vehiculo', e.target.value)}
                        >
                            <option value="carro">Carro</option>
                            <option value="moto">Moto</option>
                        </select>
                    </label>
                    <label className="visitantes-campo">
                        <span className="visitantes-label">Placa</span>
                        <input
                            type="text"
                            className="visitantes-input visitantes-placa"
                            placeholder="ABC123"
                            value={nuevoVisitante.placa_vehiculo}
                            onChange={e => onChange('placa_vehiculo', e.target.value.toUpperCase())}
                            required
                        />
                    </label>
                </div>
            ) : (
                <p className="visitantes-ayuda visitantes-ayuda--bloque">
                    Marca esta opción solo si el visitante ingresa en carro o moto.
                </p>
            )}

            {nuevoVisitante.tiene_vehiculo && tipoOcupaCupo && sinCupo && (
                <span className="visitantes-aviso visitantes-aviso--error">
                    No hay cupo disponible para parqueadero vehicular.
                </span>
            )}
            {nuevoVisitante.tiene_vehiculo && !tipoOcupaCupo && (
                <span className="visitantes-aviso">
                    La moto se registra sin ocupar cupo de parqueadero.
                </span>
            )}
        </div>
    </section>
);

export default VisitanteVehiculoSection;
