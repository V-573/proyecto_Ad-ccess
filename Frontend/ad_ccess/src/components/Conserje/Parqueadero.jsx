import { useCallback, useEffect, useMemo, useState } from 'react';
import clienteAxios from '../../api/axios';
import usePaginacion from '../../hooks/usePaginacion';
import Paginacion from '../Paginacion';

const DIAS = [
    { valor: 1, label: 'L' },
    { valor: 2, label: 'M' },
    { valor: 3, label: 'X' },
    { valor: 4, label: 'J' },
    { valor: 5, label: 'V' },
    { valor: 6, label: 'S' },
    { valor: 7, label: 'D' },
];

const ETIQUETAS_ORIGEN = {
    propietario: 'Propietario',
    externo: 'Externo',
    visitante: 'Visitante',
};

const ETIQUETAS_ESTADO = {
    habilitado: 'Habilitado hoy',
    siempre: 'Habilitado (todos los días)',
    fuera_turno: 'Fuera de turno hoy',
    desactivado: 'Desactivado por administración',
};

const ETIQUETAS_TIPO = {
    carro: 'Carro',
    moto: 'Moto',
};

const ESTADO_TIPO_INICIAL = {
    total: 0,
    dentro: 0,
    ocupados: 0,
    sin_cupo: 0,
};

const ESTADO_INICIAL = {
    total: 0,
    ocupados: 0,
    disponibles: 0,
    reservados: 0,
    activos_hoy: 0,
    propietarios_dentro: 0,
    externos_dentro: 0,
    visitantes_dentro: 0,
    cupos_no_residentes: 0,
    sobrecupo: false,
    tipos: {
        carro: { ...ESTADO_TIPO_INICIAL },
        moto: { ...ESTADO_TIPO_INICIAL },
    },
};

const MENSAJE_SIN_CUPO = 'No se puede registrar el ingreso porque no hay cupo disponible para parqueadero vehicular.';

const normalizarPlaca = (placa) => (placa || '').toUpperCase().replace(/\s+/g, '').trim();

const formatearFecha = (fecha) => {
    if (!fecha) return '—';
    return new Date(fecha).toLocaleString();
};

const Parqueadero = () => {
    const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
    const esAdmin = usuario?.rol?.toLowerCase() === 'admin';

    const [estado, setEstado] = useState(ESTADO_INICIAL);
    const [movimientos, setMovimientos] = useState([]);
    const [historial, setHistorial] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);
    const [tab, setTab] = useState('dentro');
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [aviso, setAviso] = useState(null);

    const [placa, setPlaca] = useState('');
    const [tipoVehiculo, setTipoVehiculo] = useState('carro');
    const [observaciones, setObservaciones] = useState('');
    const [propietario, setPropietario] = useState(null);
    const [busquedaPropietario, setBusquedaPropietario] = useState('');
    const [resultadosPropietarios, setResultadosPropietarios] = useState([]);
    const [busquedaVehiculos, setBusquedaVehiculos] = useState('');
    const [capacidad, setCapacidad] = useState({ carros: '', motos: '' });

    const pagMovimientos = usePaginacion(movimientos);
    const pagHistorial = usePaginacion(historial);

    const mostrarAviso = (tipo, texto) => setAviso({ tipo, texto });

    const cabeceras = () => ({
        Authorization: `Bearer ${localStorage.getItem('token')}`,
    });

    const cargarDatos = useCallback(async () => {
        try {
            setCargando(true);
            const [resEstado, resMovimientos, resVehiculos] = await Promise.all([
                clienteAxios.get('/parqueadero/estado', { headers: cabeceras() }),
                clienteAxios.get('/parqueadero/movimientos?estado=activos', { headers: cabeceras() }),
                clienteAxios.get('/parqueadero/vehiculos', { headers: cabeceras() }),
            ]);

            setEstado(resEstado.data);
            setMovimientos(resMovimientos.data);
            setVehiculos(resVehiculos.data);
        } catch (error) {
            console.error('Error al cargar el parqueadero', error);
            mostrarAviso('error', error.response?.data?.error || 'No se pudo cargar el parqueadero.');
        } finally {
            setCargando(false);
        }
    }, []);

    const cargarHistorial = useCallback(async () => {
        try {
            const { data } = await clienteAxios.get('/parqueadero/movimientos?estado=historial&limite=200', {
                headers: cabeceras(),
            });
            setHistorial(data);
        } catch (error) {
            console.error('Error al cargar el historial de parqueadero', error);
            mostrarAviso('error', error.response?.data?.error || 'No se pudo cargar el historial.');
        }
    }, []);

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    useEffect(() => {
        if (tab === 'historial') {
            cargarHistorial();
        }
    }, [tab, cargarHistorial]);

    useEffect(() => {
        setCapacidad({
            carros: estado.tipos.carro.total,
            motos: estado.tipos.moto.total,
        });
    }, [estado.tipos.carro.total, estado.tipos.moto.total]);

    const placaNormalizada = normalizarPlaca(placa);

    const vehiculoDetectado = useMemo(
        () => vehiculos.find((v) => normalizarPlaca(v.placa) === placaNormalizada),
        [vehiculos, placaNormalizada]
    );

    const esExterno = placaNormalizada.length >= 3 && !vehiculoDetectado;

    // Carro siempre ocupa cupo; moto solo si la unidad tiene parqueadero de motos.
    const tipoSeleccionadoOcupaCupo = tipoVehiculo === 'carro' || estado.tipos.moto.total > 0;
    const vehiculoActualOcupaCupo = vehiculoDetectado
        ? (vehiculoDetectado.tipo === 'carro' || estado.tipos.moto.total > 0)
        : tipoSeleccionadoOcupaCupo;
    const sinCupoParaRegistro = placaNormalizada.length >= 3
        && vehiculoActualOcupaCupo
        && (vehiculoDetectado
            ? estado.ocupados >= estado.total
            : estado.disponibles <= 0);

    const vehiculosFiltrados = useMemo(() => {
        const termino = busquedaVehiculos.trim().toLowerCase();
        if (!termino) return vehiculos;

        return vehiculos.filter((v) => (
            v.placa?.toLowerCase().includes(termino)
            || ETIQUETAS_TIPO[v.tipo]?.toLowerCase().includes(termino)
            || v.propietario_nombre?.toLowerCase().includes(termino)
            || String(v.casa_apto || '').toLowerCase().includes(termino)
        ));
    }, [vehiculos, busquedaVehiculos]);

    const pagVehiculos = usePaginacion(vehiculosFiltrados);

    const buscarPropietarios = async (texto) => {
        setBusquedaPropietario(texto);

        if (texto.trim().length < 2) {
            setResultadosPropietarios([]);
            return;
        }

        try {
            const { data } = await clienteAxios.get(
                `/acceso/buscar-propietario?q=${encodeURIComponent(texto.trim())}`,
                { headers: cabeceras() }
            );
            setResultadosPropietarios(data);
        } catch (error) {
            console.error('Error al buscar propietarios', error);
            setResultadosPropietarios([]);
        }
    };

    const seleccionarPropietario = (seleccionado) => {
        setPropietario(seleccionado);
        setBusquedaPropietario(`${seleccionado.casa_apto || ''} - ${seleccionado.nombre_completo}`);
        setResultadosPropietarios([]);
    };

    const limpiarFormulario = () => {
        setPlaca('');
        setTipoVehiculo('carro');
        setObservaciones('');
        setPropietario(null);
        setBusquedaPropietario('');
        setResultadosPropietarios([]);
    };

    const registrarEntrada = async (event) => {
        event.preventDefault();

        if (!placaNormalizada) {
            mostrarAviso('error', 'Escribe la placa del vehículo.');
            return;
        }

        if (!vehiculoDetectado && !propietario) {
            mostrarAviso('error', 'Selecciona el apartamento o propietario relacionado.');
            return;
        }

        if (sinCupoParaRegistro) {
            mostrarAviso('error', MENSAJE_SIN_CUPO);
            return;
        }

        try {
            setGuardando(true);
            const cuerpo = {
                placa: placaNormalizada,
                observaciones: observaciones.trim(),
            };

            if (!vehiculoDetectado) {
                cuerpo.usuario_id = propietario.id;
                cuerpo.tipo_vehiculo = tipoVehiculo;
            }

            const { data } = await clienteAxios.post('/parqueadero/entrada', cuerpo, {
                headers: cabeceras(),
            });

            setEstado(data.estado);
            mostrarAviso('exito', `${placaNormalizada} registrado como ${ETIQUETAS_ORIGEN[data.movimiento.origen].toLowerCase()}.`);
            limpiarFormulario();
            await cargarDatos();
        } catch (error) {
            mostrarAviso('error', error.response?.data?.error || 'No se pudo registrar la entrada.');
        } finally {
            setGuardando(false);
        }
    };

    const actualizarCapacidad = async (event) => {
        event.preventDefault();

        try {
            setGuardando(true);
            const { data } = await clienteAxios.patch('/parqueadero/capacidad', {
                parqueaderos_carros: capacidad.carros,
                parqueaderos_motos: capacidad.motos,
            }, { headers: cabeceras() });

            setEstado(data.estado);
            mostrarAviso('exito', 'Capacidad del parqueadero actualizada.');
            await cargarDatos();
        } catch (error) {
            mostrarAviso('error', error.response?.data?.error || 'No se pudo actualizar la capacidad.');
        } finally {
            setGuardando(false);
        }
    };

    const registrarSalida = async (placaSalida) => {
        if (!window.confirm(`¿Registrar la salida de ${placaSalida}?`)) return;

        try {
            setGuardando(true);
            const { data } = await clienteAxios.post('/parqueadero/salida', {
                placa: placaSalida,
            }, { headers: cabeceras() });

            setEstado(data.estado);
            const mensaje = data.origen === 'visitante'
                ? 'Vehículo de visitante retirado. La visita también quedó cerrada.'
                : `Salida de ${placaSalida} registrada.`;
            mostrarAviso('exito', mensaje);
            await cargarDatos();
            await cargarHistorial();
        } catch (error) {
            mostrarAviso('error', error.response?.data?.error || 'No se pudo registrar la salida.');
        } finally {
            setGuardando(false);
        }
    };

    const actualizarVehiculo = async (vehiculo, cambios) => {
        try {
            setGuardando(true);
            const { data } = await clienteAxios.patch(
                `/parqueadero/vehiculos/${vehiculo.id}`,
                cambios,
                { headers: cabeceras() }
            );

            setVehiculos((actuales) => actuales.map((v) => (v.id === data.id ? data : v)));
            await cargarDatos();
            mostrarAviso('exito', 'Estado de parqueadero actualizado.');
        } catch (error) {
            mostrarAviso('error', error.response?.data?.error || 'No se pudo actualizar el vehículo.');
        } finally {
            setGuardando(false);
        }
    };

    const alternarActivo = (vehiculo) => {
        actualizarVehiculo(vehiculo, { parqueadero_activo: !vehiculo.parqueadero_activo });
    };

    const alternarDia = (vehiculo, dia) => {
        const actuales = vehiculo.dias_parqueadero.length > 0
            ? vehiculo.dias_parqueadero
            : DIAS.map((d) => d.valor);

        const nuevos = actuales.includes(dia)
            ? actuales.filter((d) => d !== dia)
            : [...actuales, dia].sort((a, b) => a - b);

        if (nuevos.length === 0) {
            mostrarAviso('error', 'Selecciona al menos un día o desactiva el vehículo.');
            return;
        }

        actualizarVehiculo(vehiculo, {
            dias: nuevos.length === DIAS.length ? [] : nuevos,
        });
    };

    const diasVehiculo = (vehiculo) => (
        vehiculo.dias_parqueadero.length > 0
            ? vehiculo.dias_parqueadero
            : DIAS.map((d) => d.valor)
    );

    return (
        <div className="parqueadero">
            <div className="parqueadero-encabezado">
                <div>
                    <h2 className="section-title">Control de Parqueadero</h2>
                    <p className="parqueadero-subtitulo">
                        Registra entradas y salidas por placa. Los cupos de residentes quedan reservados.
                    </p>
                </div>
                <button type="button" className="parqueadero-btn-refrescar" onClick={cargarDatos} disabled={cargando}>
                    Actualizar
                </button>
            </div>

            {aviso && (
                <div className={`parqueadero-aviso parqueadero-aviso--${aviso.tipo}`}>
                    {aviso.texto}
                </div>
            )}

            <div className="parqueadero-widgets">
                <div className="parqueadero-widget">
                    <span>Total</span>
                    <strong>{estado.total}</strong>
                </div>
                <div className="parqueadero-widget parqueadero-widget--disponible">
                    <span>Disponibles</span>
                    <strong>{estado.disponibles}</strong>
                </div>
                <div className="parqueadero-widget">
                    <span>Ocupados</span>
                    <strong>{estado.ocupados}</strong>
                </div>
                <div className="parqueadero-widget">
                    <span>Reservados residentes</span>
                    <strong>{estado.reservados}</strong>
                </div>
                <div className="parqueadero-widget">
                    <span>Carros dentro</span>
                    <strong>{estado.tipos.carro.dentro}</strong>
                </div>
                <div className="parqueadero-widget">
                    <span>Motos dentro</span>
                    <strong>{estado.tipos.moto.dentro}</strong>
                </div>
            </div>

            {estado.sobrecupo && (
                <div className="parqueadero-aviso parqueadero-aviso--error">
                    Hay más vehículos activos que parqueaderos. Revisa la rotación.
                </div>
            )}

            {esAdmin && (
                <section className="parqueadero-card parqueadero-capacidad">
                    <h3>Capacidad del parqueadero</h3>
                    <form className="parqueadero-capacidad-form" onSubmit={actualizarCapacidad}>
                        <div className="parqueadero-capacidad-campo">
                            <label htmlFor="capacidad-carros">Carros</label>
                            <input
                                id="capacidad-carros"
                                type="number"
                                min="0"
                                className="parqueadero-input"
                                value={capacidad.carros}
                                onChange={(e) => setCapacidad({ ...capacidad, carros: e.target.value })}
                                required
                            />
                        </div>
                        <div className="parqueadero-capacidad-campo">
                            <label htmlFor="capacidad-motos">Motos (opcional)</label>
                            <input
                                id="capacidad-motos"
                                type="number"
                                min="0"
                                className="parqueadero-input"
                                value={capacidad.motos}
                                onChange={(e) => setCapacidad({ ...capacidad, motos: e.target.value })}
                            />
                        </div>
                        <button type="submit" className="parqueadero-btn-primario" disabled={guardando}>
                            Guardar capacidad
                        </button>
                    </form>
                </section>
            )}

            <div className="parqueadero-grid">
                <section className="parqueadero-card">
                    <h3>Registrar movimiento</h3>
                    <form className="parqueadero-form" onSubmit={registrarEntrada}>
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
                                    onChange={(e) => buscarPropietarios(e.target.value)}
                                />

                                {resultadosPropietarios.length > 0 && (
                                    <ul className="parqueadero-resultados">
                                        {resultadosPropietarios.map((p) => (
                                            <li key={p.id}>
                                                <button type="button" onClick={() => seleccionarPropietario(p)}>
                                                    Apto {p.casa_apto || '—'} · {p.nombre_completo}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {propietario && (
                                    <div className="parqueadero-seleccionado">
                                        Relacionado con Apto {propietario.casa_apto || '—'} · {propietario.nombre_completo}
                                        <button
                                            type="button"
                                            className="parqueadero-limpiar"
                                            onClick={() => {
                                                setPropietario(null);
                                                setBusquedaPropietario('');
                                            }}
                                        >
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
                                                    onClick={() => registrarSalida(m.placa)}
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
            </div>

            <section className="parqueadero-card parqueadero-card--ancha">
                <div className="parqueadero-tabs">
                    <button
                        type="button"
                        className={tab === 'dentro' ? 'activo' : ''}
                        onClick={() => setTab('dentro')}
                    >
                        Vehículos registrados
                    </button>
                    <button
                        type="button"
                        className={tab === 'historial' ? 'activo' : ''}
                        onClick={() => setTab('historial')}
                    >
                        Historial
                    </button>
                </div>

                {tab === 'dentro' ? (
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
                                                                onClick={() => actualizarVehiculo(v, { dias: [] })}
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
                                                                onClick={() => esAdmin && alternarDia(v, dia.valor)}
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
                                                                onChange={() => alternarActivo(v)}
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
                ) : (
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
                )}
            </section>
        </div>
    );
};

export default Parqueadero;
