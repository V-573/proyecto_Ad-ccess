import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, LogOut } from 'lucide-react';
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

    const seleccionarAdministracion = () => {
        setNuevoVisitante({
            ...nuevoVisitante,
            usuario_visitado_id: 'administracion',
            nombrePropietario: 'Administración (unidad residencial)',
        });
        setResultadosPropietarios([]);
    };

    const registrarEntrada = async (e) => {
        e.preventDefault();
        if (!nuevoVisitante.usuario_visitado_id) return alert("Selecciona un propietario o Administración");

        if (nuevoVisitante.tiene_vehiculo && tipoOcupaCupo && sinCupo) {
            return alert("No hay cupos de parqueadero disponibles para el vehículo.");
        }

        // Mapeamos los nombres del estado a los nombres que espera la DB
        const datosAEnviar = {
            nombre_visitante: nuevoVisitante.nombre,
            identificacion_visitante: nuevoVisitante.identificacion,
            usuario_visitado_id: nuevoVisitante.usuario_visitado_id,
            destino_administracion: nuevoVisitante.usuario_visitado_id === 'administracion',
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
                        <input
                            type="text"
                            className="visitantes-input"
                            placeholder="Nombre del Visitante"
                            value={nuevoVisitante.nombre}
                            onChange={e => setNuevoVisitante({ ...nuevoVisitante, nombre: e.target.value })}
                            required
                        />
                        <input
                            type="text"
                            className="visitantes-input"
                            placeholder="Cédula / ID"
                            value={nuevoVisitante.identificacion}
                            onChange={e => setNuevoVisitante({ ...nuevoVisitante, identificacion: e.target.value })}
                            required
                        />

                        <button
                            type="button"
                            className={`visitantes-btn-admin ${nuevoVisitante.usuario_visitado_id === 'administracion' ? 'activo' : ''}`}
                            onClick={seleccionarAdministracion}
                        >
                            Administración (unidad residencial)
                        </button>

                        <div className="visitantes-buscador">
                            <input
                                type="text"
                                className="visitantes-input"
                                placeholder="O buscar Apto o Propietario..."
                                style={{ backgroundColor: nuevoVisitante.usuario_visitado_id ? '#eff6ff' : 'white' }}
                                value={nuevoVisitante.nombrePropietario}
                                onChange={e => buscarPropietario(e.target.value)}
                                required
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

                        <select
                            className="visitantes-input"
                            value={nuevoVisitante.motivo}
                            onChange={e => setNuevoVisitante({ ...nuevoVisitante, motivo: e.target.value })}
                        >
                            <option value="personal">Visita Personal</option>
                            <option value="trabajador">Trabajador</option>
                            <option value="domicilio">Domicilio</option>
                            <option value="mantenimiento">Mantenimiento</option>
                        </select>

                        <div className="visitantes-vehiculo">
                            <label className="visitantes-checkbox">
                                <input
                                    type="checkbox"
                                    disabled={sinCupoVehiculo}
                                    checked={nuevoVisitante.tiene_vehiculo}
                                    onChange={(e) => setNuevoVisitante({ ...nuevoVisitante, tiene_vehiculo: e.target.checked })}
                                />
                                ¿Trae Vehículo? {sinCupoVehiculo && <span style={{ color: '#f87171' }}>(Sin cupo para vehículos)</span>}
                            </label>
                            {nuevoVisitante.tiene_vehiculo && (
                                <>
                                    <select
                                        className="visitantes-input"
                                        value={nuevoVisitante.tipo_vehiculo}
                                        onChange={e => setNuevoVisitante({ ...nuevoVisitante, tipo_vehiculo: e.target.value })}
                                    >
                                        <option value="carro">Carro</option>
                                        <option value="moto">Moto</option>
                                    </select>
                                    <input
                                        type="text"
                                        className="visitantes-input visitantes-placa"
                                        placeholder="PLACA"
                                        value={nuevoVisitante.placa_vehiculo}
                                        onChange={e => setNuevoVisitante({ ...nuevoVisitante, placa_vehiculo: e.target.value.toUpperCase() })}
                                        required
                                    />
                                    {tipoOcupaCupo && sinCupo && (
                                        <span style={{ color: '#f87171', fontSize: '1.2rem' }}>
                                            No hay cupos de parqueadero disponibles.
                                        </span>
                                    )}
                                    {!tipoOcupaCupo && (
                                        <span style={{ color: '#9aa7b4', fontSize: '1.2rem' }}>
                                            Se registra el ingreso con moto sin ocupar cupo de parqueadero.
                                        </span>
                                    )}
                                </>
                            )}
                        </div>

                        <button type="submit" className="visitantes-btn-primary">Registrar Ingreso</button>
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
