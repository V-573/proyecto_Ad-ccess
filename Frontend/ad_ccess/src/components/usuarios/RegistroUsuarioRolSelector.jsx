const ROLES = ['admin', 'conserje', 'propietario'];

const RegistroUsuarioRolSelector = ({ isEditMode, rolSeleccionado, onChangeRol }) => (
    <div className="role-selector" style={{ opacity: isEditMode ? 0.6 : 1, pointerEvents: isEditMode ? 'none' : 'auto' }}>
        <div className="role-group">
            {ROLES.map((rol) => (
                <button
                    key={rol}
                    type="button"
                    className={`role-link ${rolSeleccionado === rol ? 'is-selected' : ''}`}
                    onClick={() => onChangeRol(rol)}
                >
                    <span className="role-label">{rol.toUpperCase()}</span>
                </button>
            ))}
        </div>
    </div>
);

export default RegistroUsuarioRolSelector;
