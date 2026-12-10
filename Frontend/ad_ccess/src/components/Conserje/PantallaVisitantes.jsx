import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, LogOut, ScanLine, Camera, Clock } from 'lucide-react';
import usePaginacion from '../../hooks/usePaginacion';
import Paginacion from '../Paginacion';
import { etiquetaMotivo, claseMotivo } from '../../utils/motivosVisita';

const PantallaVisitantes = () => {
    const [visitantes, setVisitantes] = useState([]);
    const [resultadosPropietarios, setResultadosPropietarios] = useState([]);
    const [parqueadero, setParqueadero] = useState({
        total: 0,
        ocupados: 0,
        disponibles: 0,
        cupos_no_residentes: 0,
        tipos: {
            carro: { total: 0, dentro: 0, ocupados: 0, sin_cupo: 0 },
            moto: { total: 0, dentro: 0, ocupados: 0, sin_cupo: 0 },
        },
    });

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
        reiniciar,
    } = usePaginacion(visitantes);

    const [nuevoVisitante, setNuevoVisitante] = useState({
        nombre: '',
        identificacion: '',
        usuario_visitado_id: '',
        motivo: 'personal',
        observaciones: '',
        nombrePropietario: '',
        tiene_vehiculo: false,
        placa_vehiculo: '',
        tipo_vehiculo: 'carro',
    });

    const token = localStorage.getItem('token');

    const actualizarCupos = async () => {
        try {
            const res = await axios.get('http://localhost:4000/api/acceso/estado-parqueadero', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setParqueadero(res.data);
        } catch (error) {
            console.error("Error al cargar parqueaderos", error);
        }
    };

    const cargarVisitantesActivos = async () => {
        try {
            const res = await axios.get('http://localhost:4000/api/acceso/lista-gestion', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setVisitantes(res.data);
        } catch {
            console.error("Error al cargar visitantes");
        }
    };

    useEffect(() => {
        cargarVisitantesActivos();
        actualizarCupos();
    }, []);

    const seleccionarPropietario = (p) => {
        setNuevoVisitante({
            ...nuevoVisitante,
            usuario_visitado_id: p.id,
            nombrePropietario: `${p.nombre_completo} (${p.casa_apto})`
        });
        setResultadosPropietarios([]);
    };

    const esAdministracion = nuevoVisitante.motivo === 'administracion';

    const registrarEntrada = async (e) => {
        e.preventDefault();
        if (!esAdministracion && !nuevoVisitante.usuario_visitado_id) {
            return alert("Selecciona un propietario para continuar.");
        }

        if (nuevoVisitante.tiene_vehiculo && tipoOcupaCupo && sinCupo) {
            return alert("No se puede registrar el ingreso porque no hay cupo disponible para parqueadero vehicular.");
        }

        // Mapeamos los nombres del estado a los nombres que espera la DB
        const datosAEnviar = {
            nombre_visitante: nuevoVisitante.nombre,
            identificacion_visitante: nuevoVisitante.identificacion,
            usuario_visitado_id: esAdministracion ? null : nuevoVisitante.usuario_visitado_id,
            destino_administracion: esAdministracion,
            motivo: nuevoVisitante.motivo,
            observaciones: nuevoVisitante.observaciones,
            tiene_vehiculo: nuevoVisitante.tiene_vehiculo,
            placa_vehiculo: nuevoVisitante.tiene_vehiculo ? nuevoVisitante.placa_vehiculo : null,
            tipo_vehiculo: nuevoVisitante.tiene_vehiculo ? nuevoVisitante.tipo_vehiculo : null,
        };

        try {
            await axios.post('http://localhost:4000/api/acceso/entrada', datosAEnviar, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert("Entrada registrada con éxito");

            // Limpiar formulario
            setNuevoVisitante({ nombre: '', identificacion: '', usuario_visitado_id: '', motivo: 'personal', observaciones: '', nombrePropietario: '', tiene_vehiculo: false, placa_vehiculo: '', tipo_vehiculo: 'carro' });
            reiniciar(); // El nuevo registro aparece primero en la lista
            cargarVisitantesActivos();
            actualizarCupos();
        } catch (error) {
            console.error("Error detallado:", error.response?.data);
            alert(error.response?.data?.error || "Error al registrar");
        }
    };

    const registrarSalida = async (registro) => {
        try {
            if (registro.fuente === 'movimiento_parqueadero') {
                // Los vehículos registrados desde Parqueadero se cierran por placa.
                await axios.post('http://localhost:4000/api/parqueadero/salida', {
                    placa: registro.placa_vehiculo,
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.put(`http://localhost:4000/api/acceso/salida/${registro.id}`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }

            await cargarVisitantesActivos(); // Quita al visitante de la tabla
            await actualizarCupos();          // Libera el espacio en el widget
        } catch (error) {
            // Si es 404, significa que ya se le había dado salida
            if (error.response?.status === 404) {
                cargarVisitantesActivos();
            } else {
                alert("Error al registrar salida");
            }
        }
    };

    const buscarPropietario = async (termino) => {
        setNuevoVisitante({
            ...nuevoVisitante,
            nombrePropietario: termino,
            usuario_visitado_id: '',
        });
        if (termino.length < 2) return setResultadosPropietarios([]);

        try {
            const res = await axios.get(`http://localhost:4000/api/acceso/buscar-propietario?q=${termino}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setResultadosPropietarios(res.data);
        } catch {
            console.error("Error buscando propietario");
        }
    };

    const cambiarMotivo = (motivo) => {
        setNuevoVisitante((prev) => ({
            ...prev,
            motivo,
            usuario_visitado_id: motivo === 'administracion' ? '' : prev.usuario_visitado_id,
            nombrePropietario: motivo === 'administracion' ? '' : prev.nombrePropietario,
        }));
        if (motivo === 'administracion') setResultadosPropietarios([]);
    };

    const cuposNoResidentes = parqueadero.disponibles ?? parqueadero.cupos_no_residentes ?? 0;
    const porcentajeComprometido = parqueadero.porcentaje_comprometido ?? (
        parqueadero.total > 0
            ? Math.round(((parqueadero.total - cuposNoResidentes) / parqueadero.total) * 100)
            : 0
    );
    const hayMotos = (parqueadero.tipos?.moto?.total ?? 0) > 0;
    // Carro siempre ocupa cupo; moto solo si hay parqueadero de motos configurado.
    const tipoOcupaCupo = nuevoVisitante.tipo_vehiculo === 'carro' || hayMotos;
    const sinCupo = cuposNoResidentes <= 0;
    // Sin parqueadero de motos, la moto se registra sin ocupar cupo.
    const sinCupoVehiculo = sinCupo && hayMotos;

    return (
        <div className="pantalla-visitantes-container">

            {/* SECCIÓN 1: WIDGET DE PARQUEADERO */}
            <div className="parqueadero-widget">
                <div>
                    <p className="parqueadero-label">ESTADO DEL PARQUEADERO</p>
                    <h2 className="parqueadero-valor">
                        <i
                            className="ph-bold ph-car"
                            style={{ color: cuposNoResidentes > 0 ? '#10b981' : '#ef4444' }}
                        ></i>
                        {cuposNoResidentes} Cupos Disponibles
                        <span className="parqueadero-total">de {parqueadero.total} (no residentes)</span>
                    </h2>
                </div>
                <div className="parqueadero-ocupacion">
                    <div className="parqueadero-porcentaje">{porcentajeComprometido}%</div>
                    <p className="parqueadero-porcentaje-label">CUPOS COMPROMETIDOS</p>
                </div>
            </div>

            {/* SECCIÓN 2: GRID DE DOS COLUMNAS (REGISTRO Y TABLA) */}
            <div className="visitantes-grid">

                {/* COLUMNA IZQUIERDA: FORMULARIO */}
                <div className="visitantes-form-card">
                    <h3 className="visitantes-card-title">
                        <UserPlus size={20} color="#60a5fa" /> Nuevo Registro
                    </h3>

                    <form className="visitantes-form" onSubmit={registrarEntrada}>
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
                                        onChange={e => cambiarMotivo(e.target.value)}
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
                                                onChange={e => buscarPropietario(e.target.value)}
                                                required={!esAdministracion}
                                            />
                                            {resultadosPropietarios.length > 0 && (
                                                <div className="visitantes-dropdown">
                                                    {resultadosPropietarios.map(p => (
                                                        <div
                                                            key={p.id}
                                                            onClick={() => seleccionarPropietario(p)}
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

                {/* COLUMNA DERECHA: TABLA DE PRESENTES */}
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
                                                    onClick={() => registrarSalida(v)}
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
            </div>
        </div>
    );
};

export default PantallaVisitantes;
