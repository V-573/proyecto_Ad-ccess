const ParqueaderoCapacidadForm = ({ capacidad, setCapacidad, guardando, onSubmit }) => (
    <section className="parqueadero-card parqueadero-capacidad">
        <h3>Capacidad del parqueadero</h3>
        <form className="parqueadero-capacidad-form" onSubmit={onSubmit}>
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
);

export default ParqueaderoCapacidadForm;
