const VisitanteDestinoSection = ({
    nuevoVisitante,
    resultadosPropietarios,
    esAdministracion,
    onCambiarMotivo,
    onBuscarPropietario,
    onSeleccionarPropietario,
}) => (
    <section className="visitantes-form-seccion">
        <p className="visitantes-seccion-titulo">Destino y tipo de visita</p>

        <label className="visitantes-campo">
            <span className="visitantes-label">Tipo de visita</span>
            <select
                className="visitantes-input"
                value={nuevoVisitante.motivo}
                onChange={e => onCambiarMotivo(e.target.value)}
            >
                <option value="personal">Visita personal</option>
                <option value="trabajador">Trabajador</option>
                <option value="domicilio">Domicilio</option>
                <option value="mantenimiento">Mantenimiento</option>
                <option value="administracion">Administración (unidad residencial)</option>
            </select>
        </label>

        {esAdministracion ? (
            <div className="visitantes-destino-fijo">
                <strong>Destino:</strong> Administración de la unidad residencial.
                <span>No requiere seleccionar propietario.</span>
            </div>
        ) : (
            <label className="visitantes-campo">
                <span className="visitantes-label">Apartamento o propietario</span>
                <div className="visitantes-buscador">
                    <input
                        type="text"
                        className="visitantes-input"
                        placeholder="Buscar apartamento o propietario..."
                        value={nuevoVisitante.nombrePropietario}
                        onChange={e => onBuscarPropietario(e.target.value)}
                        required={!esAdministracion}
                    />
                    {resultadosPropietarios.length > 0 && (
                        <div className="visitantes-dropdown">
                            {resultadosPropietarios.map(p => (
                                <div
                                    key={p.id}
                                    onClick={() => onSeleccionarPropietario(p)}
                                    className="visitantes-dropdown-item"
                                >
                                    <strong>{p.casa_apto}</strong> - {p.nombre_completo}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                {nuevoVisitante.usuario_visitado_id && (
                    <span className="visitantes-ayuda visitantes-ayuda--ok">Propietario seleccionado.</span>
                )}
            </label>
        )}
    </section>
);

export default VisitanteDestinoSection;
