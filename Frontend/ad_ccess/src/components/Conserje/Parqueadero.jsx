import usePaginacion from '../../hooks/usePaginacion';
import useParqueadero from '../../hooks/useParqueadero';
import ParqueaderoResumen from './Parqueadero/ParqueaderoResumen';
import ParqueaderoCapacidadForm from './Parqueadero/ParqueaderoCapacidadForm';
import ParqueaderoEntradaForm from './Parqueadero/ParqueaderoEntradaForm';
import ParqueaderoMovimientosTable from './Parqueadero/ParqueaderoMovimientosTable';
import ParqueaderoVehiculosTable from './Parqueadero/ParqueaderoVehiculosTable';
import ParqueaderoHistorial from './Parqueadero/ParqueaderoHistorial';

const Parqueadero = () => {
    const {
        esAdmin,
        estado,
        movimientos,
        historial,
        vehiculosFiltrados,
        tab,
        setTab,
        cargando,
        guardando,
        aviso,
        placa,
        setPlaca,
        tipoVehiculo,
        setTipoVehiculo,
        observaciones,
        setObservaciones,
        propietario,
        busquedaPropietario,
        resultadosPropietarios,
        busquedaVehiculos,
        setBusquedaVehiculos,
        capacidad,
        setCapacidad,
        vehiculoDetectado,
        esExterno,
        tipoSeleccionadoOcupaCupo,
        sinCupoParaRegistro,
        cargarDatos,
        buscarPropietarios,
        seleccionarPropietario,
        limpiarPropietario,
        registrarEntrada,
        actualizarCapacidad,
        registrarSalida,
        actualizarVehiculo,
        alternarActivo,
        alternarDia,
    } = useParqueadero();

    const pagMovimientos = usePaginacion(movimientos);
    const pagHistorial = usePaginacion(historial);
    const pagVehiculos = usePaginacion(vehiculosFiltrados);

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

            <ParqueaderoResumen estado={estado} />

            {esAdmin && (
                <ParqueaderoCapacidadForm
                    capacidad={capacidad}
                    setCapacidad={setCapacidad}
                    guardando={guardando}
                    onSubmit={actualizarCapacidad}
                />
            )}

            <div className="parqueadero-grid">
                <ParqueaderoEntradaForm
                    placa={placa}
                    setPlaca={setPlaca}
                    tipoVehiculo={tipoVehiculo}
                    setTipoVehiculo={setTipoVehiculo}
                    observaciones={observaciones}
                    setObservaciones={setObservaciones}
                    propietario={propietario}
                    busquedaPropietario={busquedaPropietario}
                    resultadosPropietarios={resultadosPropietarios}
                    vehiculoDetectado={vehiculoDetectado}
                    esExterno={esExterno}
                    tipoSeleccionadoOcupaCupo={tipoSeleccionadoOcupaCupo}
                    sinCupoParaRegistro={sinCupoParaRegistro}
                    guardando={guardando}
                    onSubmit={registrarEntrada}
                    onBuscarPropietarios={buscarPropietarios}
                    onSeleccionarPropietario={seleccionarPropietario}
                    onLimpiarPropietario={limpiarPropietario}
                />

                <ParqueaderoMovimientosTable
                    movimientos={movimientos}
                    pagMovimientos={pagMovimientos}
                    guardando={guardando}
                    onRegistrarSalida={registrarSalida}
                />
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
                    <ParqueaderoVehiculosTable
                        esAdmin={esAdmin}
                        vehiculosFiltrados={vehiculosFiltrados}
                        pagVehiculos={pagVehiculos}
                        busquedaVehiculos={busquedaVehiculos}
                        setBusquedaVehiculos={setBusquedaVehiculos}
                        guardando={guardando}
                        onActualizarVehiculo={actualizarVehiculo}
                        onAlternarDia={alternarDia}
                        onAlternarActivo={alternarActivo}
                    />
                ) : (
                    <ParqueaderoHistorial pagHistorial={pagHistorial} />
                )}
            </section>
        </div>
    );
};

export default Parqueadero;
