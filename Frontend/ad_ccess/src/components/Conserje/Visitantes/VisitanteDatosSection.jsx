import { ScanLine } from 'lucide-react';

const VisitanteDatosSection = ({ nuevoVisitante, onChange }) => (
    <section className="visitantes-form-seccion">
        <p className="visitantes-seccion-titulo">Datos del visitante</p>
        <div className="visitantes-campos-grid">
            <label className="visitantes-campo">
                <span className="visitantes-label">Nombre completo</span>
                <input
                    type="text"
                    className="visitantes-input"
                    placeholder="Nombre del visitante"
                    value={nuevoVisitante.nombre}
                    onChange={e => onChange('nombre', e.target.value)}
                    required
                />
            </label>

            <label className="visitantes-campo">
                <span className="visitantes-label">Cédula / ID</span>
                <div className="visitantes-cedula-row">
                    <input
                        type="text"
                        className="visitantes-input"
                        placeholder="Número de identificación"
                        value={nuevoVisitante.identificacion}
                        onChange={e => onChange('identificacion', e.target.value)}
                        required
                    />
                    <button
                        type="button"
                        className="visitantes-btn-scan"
                        disabled
                        title="Lectura por QR próximamente"
                    >
                        <ScanLine size={16} />
                        Escanear
                    </button>
                </div>
                <span className="visitantes-ayuda">
                    Digita la cédula o usa el lector QR cuando esté disponible.
                </span>
            </label>
        </div>
    </section>
);

export default VisitanteDatosSection;
