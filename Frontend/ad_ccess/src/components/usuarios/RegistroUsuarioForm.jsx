import RegistroUsuarioRolSelector from './RegistroUsuarioRolSelector';
import RegistroUsuarioDatosPersonales from './RegistroUsuarioDatosPersonales';
import RegistroUsuarioFoto from './RegistroUsuarioFoto';
import RegistroUsuarioFamilia from './RegistroUsuarioFamilia';
import RegistroUsuarioVehiculos from './RegistroUsuarioVehiculos';
import RegistroUsuarioSeguridad from './RegistroUsuarioSeguridad';

const RegistroUsuarioForm = ({
    isEditMode,
    rolSeleccionado,
    setRolSeleccionado,
    formData,
    preview,
    miembros,
    nuevoMiembro,
    setNuevoMiembro,
    previewFamiliar,
    vehiculos,
    nuevoVehiculo,
    setNuevoVehiculo,
    handleChange,
    handleFotoPrincipal,
    handleFotoFamiliar,
    agregarMiembro,
    eliminarMiembro,
    agregarVehiculo,
    eliminarVehiculo,
    handleSubmit,
    navigate,
}) => (
    <div className="content-container">
        <header className="page-header">
            <h1 className="page-title">
                {isEditMode ? `Editando: ${formData.nombre_completo}` : 'Escoja uno de los tres roles a registrar:'}
            </h1>
        </header>

        <RegistroUsuarioRolSelector
            isEditMode={isEditMode}
            rolSeleccionado={rolSeleccionado}
            onChangeRol={setRolSeleccionado}
        />

        <form className="profile-form" onSubmit={handleSubmit}>
            <RegistroUsuarioDatosPersonales formData={formData} onChange={handleChange} />

            <RegistroUsuarioFoto
                isEditMode={isEditMode}
                preview={preview}
                onFotoChange={handleFotoPrincipal}
            />

            {rolSeleccionado === 'propietario' && (
                <section className="personalData">
                    <h3 className="titulo-seccion">Datos de Residencia</h3>
                    <input
                        type="text"
                        name="casa_apto"
                        value={formData.casa_apto}
                        placeholder="Ej: Apto 402"
                        className="input"
                        onChange={handleChange}
                        required
                    />
                </section>
            )}

            {rolSeleccionado === 'propietario' && (
                <div className="additional-info">
                    <RegistroUsuarioFamilia
                        miembros={miembros}
                        nuevoMiembro={nuevoMiembro}
                        setNuevoMiembro={setNuevoMiembro}
                        previewFamiliar={previewFamiliar}
                        onFotoFamiliar={handleFotoFamiliar}
                        onAgregar={agregarMiembro}
                        onEliminar={eliminarMiembro}
                    />

                    <RegistroUsuarioVehiculos
                        vehiculos={vehiculos}
                        nuevoVehiculo={nuevoVehiculo}
                        setNuevoVehiculo={setNuevoVehiculo}
                        onAgregar={agregarVehiculo}
                        onEliminar={eliminarVehiculo}
                    />
                </div>
            )}

            <RegistroUsuarioSeguridad isEditMode={isEditMode} onChange={handleChange} />

            <div className="form-actions">
                <button type="submit" className="btn btn--primary"> {isEditMode ? 'GUARDAR CAMBIOS' : 'REGISTRAR'} </button>
                <button type="button" className="btn btn--secondary" onClick={() => navigate('/usuarios')}> CANCELAR </button>
            </div>
        </form>
    </div>
);

export default RegistroUsuarioForm;
