const RegistroUsuarioSeguridad = ({ isEditMode, onChange }) => (
    <section className="cambiarClave">
        <h3 className="titulo-seccion" style={{ fontSize: '2rem', color: '#afaaaa', marginBottom: '1rem' }} >Seguridad</h3>
        <p style={{ fontSize: '1.5rem', color: '#afaaaa', marginBottom: '1rem' }}>
            {isEditMode ? '(Dejar en blanco para no cambiar)' : 'Defina una contraseña'}
        </p>
        <div className="campo-contenedor">
            <input type="password" name="password" placeholder="Nueva Contraseña" className="input-pw" onChange={onChange} required={!isEditMode} />
            <input type="password" name="confirmPassword" placeholder="Confirmar Contraseña" className="input-pw" onChange={onChange} required={!isEditMode} />
        </div>
    </section>
);

export default RegistroUsuarioSeguridad;
