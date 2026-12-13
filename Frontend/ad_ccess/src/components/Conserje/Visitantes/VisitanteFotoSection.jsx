import { Camera, Clock } from 'lucide-react';

const VisitanteFotoSection = () => (
    <section className="visitantes-form-seccion visitantes-foto-seccion">
        <div className="visitantes-foto-header">
            <p className="visitantes-seccion-titulo">Registro fotográfico</p>
            <span className="visitantes-badge-proximo"><Clock size={12} /> Próximamente</span>
        </div>
        <div className="visitantes-foto-cuerpo">
            <div className="visitantes-foto-placeholder" aria-label="Espacio para foto del visitante">
                <Camera size={30} />
                <span>Foto del visitante</span>
            </div>
            <div className="visitantes-foto-info">
                <p className="visitantes-foto-texto">
                    Aquí se guardará la foto del visitante junto con sus datos.
                    La captura por cámara se habilitará en una próxima versión.
                </p>
                <button type="button" className="visitantes-btn-foto" disabled>
                    <Camera size={15} />
                    Capturar foto
                </button>
            </div>
        </div>
    </section>
);

export default VisitanteFotoSection;
