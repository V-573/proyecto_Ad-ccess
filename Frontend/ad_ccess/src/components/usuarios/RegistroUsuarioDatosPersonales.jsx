const RegistroUsuarioDatosPersonales = ({ formData, onChange }) => (
    <section className="personalData">
        <h3 className="titulo-seccion">Datos Personales</h3>
        <div className="campo-contenedor">
            <input type="text" name="nombre_completo" value={formData.nombre_completo} placeholder="Nombre Completo" className="input" onChange={onChange} required />
            <input type="text" name="identificacion" value={formData.identificacion} placeholder="Identificación" className="input" onChange={onChange} required />
            <input type="email" name="email" value={formData.email} placeholder="Correo electrónico" className="input" onChange={onChange} required />
            <input type="tel" name="telefono" value={formData.telefono} placeholder="Numero de telefono" className="input" onChange={onChange} required />
        </div>
    </section>
);

export default RegistroUsuarioDatosPersonales;
