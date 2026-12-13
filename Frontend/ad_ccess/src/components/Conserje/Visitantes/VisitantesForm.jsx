import { UserPlus } from 'lucide-react';
import VisitanteDatosSection from './VisitanteDatosSection';
import VisitanteFotoSection from './VisitanteFotoSection';
import VisitanteDestinoSection from './VisitanteDestinoSection';
import VisitanteVehiculoSection from './VisitanteVehiculoSection';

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
                <VisitanteDatosSection
                    nuevoVisitante={nuevoVisitante}
                    onChange={onChange}
                />

                <VisitanteFotoSection />

                <VisitanteDestinoSection
                    nuevoVisitante={nuevoVisitante}
                    resultadosPropietarios={resultadosPropietarios}
                    esAdministracion={esAdministracion}
                    onCambiarMotivo={onCambiarMotivo}
                    onBuscarPropietario={onBuscarPropietario}
                    onSeleccionarPropietario={onSeleccionarPropietario}
                />

                <VisitanteVehiculoSection
                    nuevoVisitante={nuevoVisitante}
                    tipoOcupaCupo={tipoOcupaCupo}
                    sinCupo={sinCupo}
                    sinCupoVehiculo={sinCupoVehiculo}
                    onChange={onChange}
                />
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
