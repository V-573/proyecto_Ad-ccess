import usePaginacion from '../../hooks/usePaginacion';
import useVisitantes from '../../hooks/useVisitantes';
import VisitantesParqueaderoWidget from './Visitantes/VisitantesParqueaderoWidget';
import VisitantesForm from './Visitantes/VisitantesForm';
import VisitantesTable from './Visitantes/VisitantesTable';

const PantallaVisitantes = () => {
    const {
        visitantes,
        nuevoVisitante,
        resultadosPropietarios,
        parqueadero,
        cuposNoResidentes,
        porcentajeComprometido,
        tipoOcupaCupo,
        sinCupo,
        sinCupoVehiculo,
        esAdministracion,
        actualizarCampo,
        seleccionarPropietario,
        registrarEntrada,
        registrarSalida,
        buscarPropietario,
        cambiarMotivo,
    } = useVisitantes();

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

    const handleRegistrarEntrada = async (e) => {
        e.preventDefault();
        const ok = await registrarEntrada();
        if (ok) reiniciar();
    };

    return (
        <div className="pantalla-visitantes-container">
            <VisitantesParqueaderoWidget
                cuposNoResidentes={cuposNoResidentes}
                total={parqueadero.total}
                porcentajeComprometido={porcentajeComprometido}
            />

            <div className="visitantes-layout">
                <VisitantesForm
                    nuevoVisitante={nuevoVisitante}
                    resultadosPropietarios={resultadosPropietarios}
                    esAdministracion={esAdministracion}
                    tipoOcupaCupo={tipoOcupaCupo}
                    sinCupo={sinCupo}
                    sinCupoVehiculo={sinCupoVehiculo}
                    onSubmit={handleRegistrarEntrada}
                    onChange={actualizarCampo}
                    onCambiarMotivo={cambiarMotivo}
                    onBuscarPropietario={buscarPropietario}
                    onSeleccionarPropietario={seleccionarPropietario}
                />

                <VisitantesTable
                    visitantes={visitantes}
                    visitantesPagina={visitantesPagina}
                    totalRegistros={totalRegistros}
                    indiceInicio={indiceInicio}
                    indiceFin={indiceFin}
                    paginaActual={paginaActual}
                    totalPaginas={totalPaginas}
                    paginasVisibles={paginasVisibles}
                    irAPagina={irAPagina}
                    anterior={anterior}
                    siguiente={siguiente}
                    onRegistrarSalida={registrarSalida}
                />
            </div>
        </div>
    );
};

export default PantallaVisitantes;
