const ParqueaderoResumen = ({ estado }) => (
    <>
        <div className="parqueadero-widgets">
            <div className="parqueadero-widget">
                <span>Total</span>
                <strong>{estado.total}</strong>
            </div>
            <div className="parqueadero-widget parqueadero-widget--disponible">
                <span>Disponibles</span>
                <strong>{estado.disponibles}</strong>
            </div>
            <div className="parqueadero-widget">
                <span>Ocupados</span>
                <strong>{estado.ocupados}</strong>
            </div>
            <div className="parqueadero-widget">
                <span>Reservados residentes</span>
                <strong>{estado.reservados}</strong>
            </div>
            <div className="parqueadero-widget">
                <span>Carros dentro</span>
                <strong>{estado.tipos.carro.dentro}</strong>
            </div>
            <div className="parqueadero-widget">
                <span>Motos dentro</span>
                <strong>{estado.tipos.moto.dentro}</strong>
            </div>
        </div>

        {estado.sobrecupo && (
            <div className="parqueadero-aviso parqueadero-aviso--error">
                Hay más vehículos activos que parqueaderos. Revisa la rotación.
            </div>
        )}
    </>
);

export default ParqueaderoResumen;
