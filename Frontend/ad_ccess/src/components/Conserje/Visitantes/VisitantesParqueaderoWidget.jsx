const VisitantesParqueaderoWidget = ({ cuposNoResidentes, total, porcentajeComprometido }) => (
    <div className="parqueadero-widget">
        <div>
            <p className="parqueadero-label">ESTADO DEL PARQUEADERO</p>
            <h2 className="parqueadero-valor">
                <i
                    className="ph-bold ph-car"
                    style={{ color: cuposNoResidentes > 0 ? '#10b981' : '#ef4444' }}
                ></i>
                {cuposNoResidentes} Cupos Disponibles
                <span className="parqueadero-total">de {total} (no residentes)</span>
            </h2>
        </div>
        <div className="parqueadero-ocupacion">
            <div className="parqueadero-porcentaje">{porcentajeComprometido}%</div>
            <p className="parqueadero-porcentaje-label">CUPOS COMPROMETIDOS</p>
        </div>
    </div>
);

export default VisitantesParqueaderoWidget;
