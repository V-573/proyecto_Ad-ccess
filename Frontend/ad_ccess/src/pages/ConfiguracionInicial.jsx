import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clienteAxios from '../api/axios';

const ConfiguracionInicial = () => {
    const navigate = useNavigate();
    const [foto, setFoto] = useState(null);
    const [preview, setPreview] = useState(null);
    const [formData, setFormData] = useState({
        nombre_completo: '',
        identificacion: '',
        email: '',
        telefono:'',
        unidad_nombre: '',
        num_casas: '',
        parqueaderos_carros: '',
        parqueaderos_motos: '',
        password: '',
        confirmPassword: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFoto(file);
        setPreview(URL.createObjectURL(file)); // Crea una URL temporal para ver la foto
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            return alert("Las contraseñas no coinciden");
        }

        // --- IMPORTANTE: Usar FormData para archivos ---
        const dataToSend = new FormData();
        // Agregamos todos los campos del form
        Object.keys(formData).forEach(key => dataToSend.append(key, formData[key]));
        // Agregamos la foto si existe
        if (foto) dataToSend.append('foto', foto);

        try {



            const token = localStorage.getItem('token');
            await clienteAxios.post('/auth/configuracion-inicial', dataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });

            alert("Configuración guardada con éxito");
            navigate('/dashboard');
        } catch (error) {
            alert(error.response?.data?.error || "Error al guardar la configuración");
        }
    };

    return (
        <div className="layout__container-initialPage">
            <main className="layout__main-initialPage">
                <header className="header-wizard">
                    <span className="header-wizard-badge">Configuración inicial</span>
                    <h2 className="site-title">Ad-ccess</h2>
                    <p>Bienvenido. Vamos a configurar tu unidad residencial.</p>
                </header>

                <form className="wizard-form" onSubmit={handleSubmit}>

                    <div className="wizard-grid">
                        {/* Columna Izquierda: Datos Personales */}
                        <section className="wizard-section">
                            <h3 className="titulo-seccion">Datos del Administrador</h3>

                            <div className="field">
                                <label htmlFor="nombre_completo">Nombre completo</label>
                                <input id="nombre_completo" type="text" name="nombre_completo" placeholder="Ej. Jhon Gaviria" className="input" onChange={handleChange} required />
                            </div>

                            <div className="field">
                                <label htmlFor="identificacion">Identificación</label>
                                <input id="identificacion" type="text" name="identificacion" placeholder="Número de documento" className="input" onChange={handleChange} required />
                            </div>

                            <div className="field">
                                <label htmlFor="email">Correo electrónico</label>
                                <input id="email" type="email" name="email" placeholder="correo@ejemplo.com" className="input" onChange={handleChange} required />
                            </div>

                            <div className="field">
                                <label htmlFor="telefono">Teléfono</label>
                                <input id="telefono" type="tel" name="telefono" placeholder="Número de contacto" className="input" onChange={handleChange} required />
                            </div>
                        </section>

                        {/* Columna Derecha: Foto */}
                        <section className="wizard-section section-foto">
                            <h3 className="titulo-seccion">Foto de Perfil</h3>
                            <label className="dropzone" htmlFor="foto-admin">
                                <input id="foto-admin" type="file" name="foto" accept="image/*" onChange={handleFileChange} hidden />
                                {preview ? (
                                    <img src={preview} alt="Vista previa" className="img-preview" />
                                ) : (
                                    <div className="dropzone-content">
                                        <i className="ph ph-camera"></i>
                                        <span>Click para subir foto</span>
                                        <small>Opcional · JPG o PNG</small>
                                    </div>
                                )}
                            </label>
                        </section>

                        {/* Datos del Conjunto */}
                        <section className="wizard-section">
                            <h3 className="titulo-seccion">Datos del Conjunto</h3>

                            <div className="field">
                                <label htmlFor="unidad_nombre">Nombre de la unidad</label>
                                <input id="unidad_nombre" type="text" name="unidad_nombre" placeholder="Ej. Conjunto El Canelo" className="input" onChange={handleChange} required />
                            </div>

                            <div className="input-group-row">
                                <div className="field">
                                    <label htmlFor="num_casas">Casas</label>
                                    <input id="num_casas" type="number" name="num_casas" min="0" placeholder="0" className="input" onChange={handleChange} required />
                                </div>
                                <div className="field">
                                    <label htmlFor="parqueaderos_carros">Parq. carros</label>
                                    <input id="parqueaderos_carros" type="number" name="parqueaderos_carros" min="0" placeholder="0" className="input" onChange={handleChange} required />
                                </div>
                                <div className="field">
                                    <label htmlFor="parqueaderos_motos">Parq. motos</label>
                                    <input id="parqueaderos_motos" type="number" name="parqueaderos_motos" min="0" placeholder="0" className="input" onChange={handleChange} />
                                </div>
                            </div>
                            <p className="input-hint">Si la unidad no tiene parqueadero de motos, deja ese campo vacío o en 0.</p>
                        </section>

                        {/* Seguridad */}
                        <section className="wizard-section">
                            <h3 className="titulo-seccion">Seguridad</h3>

                            <div className="field">
                                <label htmlFor="password">Nueva contraseña</label>
                                <input id="password" type="password" name="password" placeholder="••••••••" className="input" autoComplete="new-password" onChange={handleChange} required />
                            </div>

                            <div className="field">
                                <label htmlFor="confirmPassword">Confirmar contraseña</label>
                                <input id="confirmPassword" type="password" name="confirmPassword" placeholder="••••••••" className="input" autoComplete="new-password" onChange={handleChange} required />
                            </div>
                        </section>
                    </div>

                    <button type="submit" className="btn-finalizar">Finalizar Configuración</button>
                </form>
            </main>
        </div>
    );
};

export default ConfiguracionInicial;
