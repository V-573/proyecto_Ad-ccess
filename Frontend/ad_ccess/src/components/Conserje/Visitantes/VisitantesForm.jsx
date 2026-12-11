import { UserPlus, ScanLine, Camera, Clock } from 'lucide-react';

const VisitantesForm = ({
    nuevoVisitante,
    resultadosPropietarios,
    esAdministracion,
    tipoOcupaCupo,
    sinCupo,
    sinCupoVehiculo,
    onSubmit,
    onChange,
    onCambiarMotivo,
    onBuscarPropietario,
    onSeleccionarPropietario,
}) => (
                <div className="visitantes-form-card">
                    <h3 className="visitantes-card-title">
                        <UserPlus size={20} color="#60a5fa" /> Nuevo Registro
                    </h3>

                    <form className="visitantes-form" onSubmit={onSubmit}>
                        <div className="visitantes-form-grid">
                            <section className="visitantes-form-seccion">
                                <p className="visitantes-seccion-titulo">Datos del visitante</p>
                                <div className="visitantes-campos-grid">
                                    <label className="visitantes-campo">
                                        <span className="visitantes-label">Nombre completo</span>
                                        <input
                                            type="text"
                                            className="visitantes-input"
                                            placeholder="Nombre del visitante"
                                            value={nuevoVisitante.nombre}
                                            onChange={e => setNuevoVisitante({ ...nuevoVisitante, nombre: e.target.value })}
                                            required
                                        />
                                    </label>

                                    <label className="visitantes-campo">
                                        <span className="visitantes-label">Cédula / ID</span>
                                        <div className="visitantes-cedula-row">
                                            <input
                                                type="text"
                                                className="visitantes-input"
                                                placeholder="Número de identificación"
                                                value={nuevoVisitante.identificacion}
                                                onChange={e => setNuevoVisitante({ ...nuevoVisitante, identificacion: e.target.value })}
                                                required
                                            />
                                            <button
                                                type="button"
                                                className="visitantes-btn-scan"
                                                disabled
                                                title="Lectura por QR próximamente"
                                            >
                                                <ScanLine size={16} />
                                                Escanear
                                            </button>
                                        </div>
                                        <span className="visitantes-ayuda">
                                            Digita la cédula o usa el lector QR cuando esté disponible.
                                        </span>
                                    </label>
                                </div>
                            </section>

                            <section className="visitantes-form-seccion visitantes-foto-seccion">
                                <div className="visitantes-foto-header">
                                    <p className="visitantes-seccion-titulo">Registro fotográfico</p>
                                    <span className="visitantes-badge-proximo"><Clock size={12} /> Próximamente</span>
                                </div>
                                <div className="visitantes-foto-cuerpo">
                                    <div className="visitantes-foto-placeholder" aria-label="Espacio para foto del visitante">
                                        <Camera size={30} />
                                        <span>Foto del visitante</span>
                                    </div>
                                    <div className="visitantes-foto-info">
                                        <p className="visitantes-foto-texto">
                                            Aquí se guardará la foto del visitante junto con sus datos.
                                            La captura por cámara se habilitará en una próxima versión.
                                        </p>
                                        <button type="button" className="visitantes-btn-foto" disabled>
                                            <Camera size={15} />
                                            Capturar foto
                                        </button>
                                    </div>
                                </div>
                            </section>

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

                            <section className="visitantes-form-seccion">
                                <p className="visitantes-seccion-titulo">Vehículo</p>
                                <div className="visitantes-vehiculo">
                                    <label className="visitantes-checkbox">
                                        <input
                                            type="checkbox"
                                            disabled={sinCupoVehiculo}
                                            checked={nuevoVisitante.tiene_vehiculo}
                                            onChange={(e) => setNuevoVisitante({ ...nuevoVisitante, tiene_vehiculo: e.target.checked })}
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
                                                    onChange={e => setNuevoVisitante({ ...nuevoVisitante, tipo_vehiculo: e.target.value })}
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
                                                    onChange={e => setNuevoVisitante({ ...nuevoVisitante, placa_vehiculo: e.target.value.toUpperCase() })}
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
                        </div>

                        <div className="visitantes-form-acciones">
                            <p className="visitantes-ayuda visitantes-ayuda--acciones">
                                Los campos marcados como obligatorios deben completarse antes de registrar.
                            </p>
                            <button type="submit" className="visitantes-btn-primary">Registrar ingreso</button>
                        </div>
                    </form>
                </div>

);

export default VisitantesForm;
