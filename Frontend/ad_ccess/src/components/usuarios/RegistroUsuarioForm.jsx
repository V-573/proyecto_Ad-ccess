import { RELACIONES_FAMILIARES } from '../../hooks/useRegistroUsuario';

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

        <div className="role-selector" style={{ opacity: isEditMode ? 0.6 : 1, pointerEvents: isEditMode ? 'none' : 'auto' }}>
            <div className="role-group">
                {['admin', 'conserje', 'propietario'].map((rol) => (
                    <button
                        key={rol}
                        type="button"
                        className={`role-link ${rolSeleccionado === rol ? 'is-selected' : ''}`}
                        onClick={() => setRolSeleccionado(rol)}
                    >
                        <span className="role-label">{rol.toUpperCase()}</span>
                    </button>
                ))}
            </div>
        </div>

        <form className="form-grid-layout" onSubmit={handleSubmit}>
            <section className="personalData">
                <h3 className="titulo-seccion">Datos Personales</h3>
                <div className="campo-contenedor">
                    <input type="text" name="nombre_completo" value={formData.nombre_completo} placeholder="Nombre Completo" className="input" onChange={handleChange} required />
                    <input type="text" name="identificacion" value={formData.identificacion} placeholder="Identificación" className="input" onChange={handleChange} required />
                    <input type="email" name="email" value={formData.email} placeholder="Correo electrónico" className="input" onChange={handleChange} required />
                    <input type="tel" name="telefono" value={formData.telefono} placeholder="Numero de telefono" className="input" onChange={handleChange} required />
                </div>
            </section>

            <section className="seccion-foto">
                <h3 className="titulo-seccion">Foto de Perfil</h3>
                <div className="cargador-contenido" onClick={() => document.getElementById('foto-upload').click()} style={{ cursor: 'pointer' }}>
                    {preview ? <img src={preview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div className="placeholder-foto">📸</div>}
                    <p className="cargador-subtitulo">{isEditMode ? 'Click para cambiar foto' : 'Click para subir foto'}</p>
                </div>
                <input type="file" id="foto-upload" style={{ display: 'none' }} onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) handleFotoPrincipal(file);
                }} accept="image/*" />
            </section>

            {rolSeleccionado === 'propietario' && (
                <>
                    <section className="personalData">
                        <h3 className="titulo-seccion">Miembros de la Familia</h3>
                        <div className="familiar-form-card" style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <input type="text" placeholder="Nombre" className="input" value={nuevoMiembro.nombre} onChange={(e) => setNuevoMiembro({ ...nuevoMiembro, nombre: e.target.value })} />
                                <input type="text" placeholder="ID" className="input" value={nuevoMiembro.identificacion} onChange={(e) => setNuevoMiembro({ ...nuevoMiembro, identificacion: e.target.value })} />
                                <select
                                    className="input"
                                    value={nuevoMiembro.relacion}
                                    onChange={(e) => setNuevoMiembro({ ...nuevoMiembro, relacion: e.target.value })}
                                >
                                    <option value="">Seleccione una relación</option>
                                    {RELACIONES_FAMILIARES.map((relacion) => (
                                        <option key={relacion} value={relacion}>{relacion}</option>
                                    ))}
                                </select>

                                <div className="foto-familiar-input">
                                    <label className="foto-familiar-container custom-file-upload">
                                        <input className="custom-file-upload" type="file" accept="image/*" onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) handleFotoFamiliar(file);
                                        }} />
                                        <span>Seleccionar imagen</span>
                                    </label>
                                    {previewFamiliar && <img src={previewFamiliar} alt="p" style={{ width: '40px', height: '40px', borderRadius: '4px' }} />}
                                </div>
                            </div>
                            <button type="button" className="btn btn--secondary-family" onClick={agregarMiembro}>+ Añadir a la lista</button>
                        </div>
                        <ul className="lista-resumen">
                            {miembros.map((m, i) => (
                                <li key={i} style={{ display: 'flex', justifyContent: 'space-between', background: '#1B2B3A', padding: '5px 10px', marginTop: '5px' }}>
                                    <span>{m.nombre} - {m.relacion}</span>
                                    <button type="button" onClick={() => eliminarMiembro(i)} style={{ color: 'red', border: 'none', background: 'none' }}>Eliminar</button>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="personalData">
                        <h3 className="titulo-seccion">Vehículos</h3>
                        <div className="form-grid-mini" style={{ display: 'flex', gap: '5px' }}>
                            <div>
                                <input type="text" placeholder="Placa" className="input" value={nuevoVehiculo.placa} onChange={(e) => setNuevoVehiculo({ ...nuevoVehiculo, placa: e.target.value })} />
                                <select className="input" value={nuevoVehiculo.tipo} onChange={(e) => setNuevoVehiculo({ ...nuevoVehiculo, tipo: e.target.value })}>
                                    <option value="carro">Carro</option>
                                    <option value="moto">Moto</option>
                                </select>
                                <input type="text" placeholder="Color" className="input" value={nuevoVehiculo.color} onChange={(e) => setNuevoVehiculo({ ...nuevoVehiculo, color: e.target.value })} />
                            </div>
                            <button type="button" className="btn btn--secondary-vehiculo" onClick={agregarVehiculo}>+ Añadir a la lista</button>
                        </div>
                        <ul className="lista-resumen">
                            {vehiculos.map((v, i) => (
                                <li key={i} style={{ display: 'flex', justifyContent: 'space-between', background: '#1B2B3A', padding: '5px 10px', marginTop: '5px' }}>
                                    <span>{v.placa} - {v.tipo} ({v.color})</span>
                                    <button
                                        type="button"
                                        onClick={() => eliminarVehiculo(i)}
                                        style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}
                                    >
                                        Eliminar
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="personalData">
                        <h3 className="titulo-seccion">Numero de casa o apartamento</h3>
                        <input type="text" name="casa_apto" value={formData.casa_apto} placeholder="Número de Casa/Apto" className="input" onChange={handleChange} required />
                    </section>
                </>
            )}

            <section className="cambiarClave">
                <h3 className="titulo-seccion" style={{ fontSize: '2rem', color: '#afaaaa', marginBottom: '1rem' }} >Seguridad</h3>
                <p style={{ fontSize: '1.5rem', color: '#afaaaa', marginBottom: '1rem' }}>
                    {isEditMode ? '(Dejar en blanco para no cambiar)' : 'Defina una contraseña'}
                </p>
                <div className="campo-contenedor">
                    <input type="password" name="password" placeholder="Nueva Contraseña" className="input-pw" onChange={handleChange} required={!isEditMode} />
                    <input type="password" name="confirmPassword" placeholder="Confirmar Contraseña" className="input-pw" onChange={handleChange} required={!isEditMode} />
                </div>
            </section>

            <div className="form-footer">
                <button type="submit" className="btn btn--primary">
                    {isEditMode ? 'Guardar Cambios' : 'Registrar Completamente'}
                </button>
                {isEditMode && (
                    <button type="button" className="btn" onClick={() => navigate(-1)} style={{ background: 'none', color: '#666' }}>
                        Cancelar
                    </button>
                )}
            </div>
        </form>
    </div>
);

export default RegistroUsuarioForm;
