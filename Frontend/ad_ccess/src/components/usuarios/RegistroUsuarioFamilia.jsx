import { RELACIONES_FAMILIARES } from '../../utils/usuario';

const RegistroUsuarioFamilia = ({
    miembros,
    nuevoMiembro,
    setNuevoMiembro,
    previewFamiliar,
    onFotoFamiliar,
    onAgregar,
    onEliminar,
}) => (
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
                            if (file) onFotoFamiliar(file);
                        }} />
                        <span>Seleccionar imagen</span>
                    </label>
                    {previewFamiliar && <img src={previewFamiliar} alt="p" style={{ width: '40px', height: '40px', borderRadius: '4px' }} />}
                </div>
            </div>
            <button type="button" className="btn btn--secondary-family" onClick={onAgregar}>+ Añadir a la lista</button>
        </div>
        <ul className="lista-resumen">
            {miembros.map((m, i) => (
                <li key={i} style={{ display: 'flex', justifyContent: 'space-between', background: '#1B2B3A', padding: '5px 10px', marginTop: '5px' }}>
                    <span>{m.nombre} - {m.relacion}</span>
                    <button type="button" onClick={() => onEliminar(i)} style={{ color: 'red', border: 'none', background: 'none' }}>Eliminar</button>
                </li>
            ))}
        </ul>
    </section>
);

export default RegistroUsuarioFamilia;
