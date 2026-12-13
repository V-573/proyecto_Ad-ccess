const RegistroUsuarioVehiculos = ({ vehiculos, nuevoVehiculo, setNuevoVehiculo, onAgregar, onEliminar }) => (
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
            <button type="button" className="btn btn--secondary-vehiculo" onClick={onAgregar}>+ Añadir a la lista</button>
        </div>
        <ul className="lista-resumen">
            {vehiculos.map((v, i) => (
                <li key={i} style={{ display: 'flex', justifyContent: 'space-between', background: '#1B2B3A', padding: '5px 10px', marginTop: '5px' }}>
                    <span>{v.placa} - {v.tipo} ({v.color})</span>
                    <button
                        type="button"
                        onClick={() => onEliminar(i)}
                        style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                        Eliminar
                    </button>
                </li>
            ))}
        </ul>
    </section>
);

export default RegistroUsuarioVehiculos;
