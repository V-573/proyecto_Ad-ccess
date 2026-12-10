import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import clienteAxios from '../api/axios';
import { useNavigate, Link } from 'react-router-dom'; // 1. Importar
import Avatar from './Avatar';
import usePaginacion from '../hooks/usePaginacion';
import Paginacion from './Paginacion';


const Usuarios = () => {


    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const navigate = useNavigate(); // 2. Inicializar

    const {
        paginaActual,
        totalPaginas,
        totalRegistros,
        indiceInicio,
        indiceFin,
        datosPagina: usuariosPagina,
        paginasVisibles,
        irAPagina,
        anterior,
        siguiente,
    } = usePaginacion(usuarios);

    const handleNuevoUsuario = () => {
        // Aquí podrías poner lógica extra si quisieras
        navigate('/usuarios/nuevo'); // 3. Navegar
    };


    useEffect(() => {
        const obtenerUsuarios = async () => {
            try {
                const token = localStorage.getItem('token');
                const respuesta = await clienteAxios.get('/auth/usuarios', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUsuarios(respuesta.data);
            } catch (error) {
                console.error("Error al obtener usuarios:", error);
            } finally {
                setCargando(false);
            }
        };
        obtenerUsuarios();
    }, []);



    const desactivarUser = async (id, nombre) => {
    const confirmar = window.confirm(
        `¿Desactivar a ${nombre}? El historial de visitas y minuta se conservará.`
    );
    if (!confirmar) return;

    try {
        const token = localStorage.getItem('token');
        await clienteAxios.delete(`/auth/usuario/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        // El backend oculta los inactivos: lo quitamos de la tabla.
        setUsuarios(usuarios.filter(u => u.id !== id));
        alert("Usuario desactivado");
    } catch (error) {
        console.error(error);
        alert(error.response?.data?.error || "No se pudo desactivar el usuario");
    }
};
    return (

        
        <div className="page-container">
            <Sidebar />

            <main className="layout-content">
                <header className="page-heading-row">
                    <h1 id="page-title">Gestión de Usuarios</h1>
                    <div className="page-actions">
                        <button className="btn btn--primary btn--add" onClick={handleNuevoUsuario}  >
                            <i className="ph ph-user-plus"></i>
                            <span style={{ marginLeft: '10px' }}>Nuevo Usuario</span>
                        </button>
                    </div>
                </header>

                <div className="table-wrapper">
                    <div className="tabla-contenedor">
                        <table className="tabla-usuarios">
                            <thead>
                                <tr className="tabla-encabezado">
                                    <th className="columna-nombre">Nombre</th>
                                    <th className="columna-rol">Rol</th>
                                    <th className="columna-usuario">Usuario</th>
                                    <th className="columna-estado">Estado</th>
                                    <th className="columna-acciones">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cargando ? (
                                    <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>Cargando datos...</td></tr>
                                ) : (
                                    usuariosPagina.map((usuario) => (
                                        <tr key={usuario.id} className="fila">
                                            <td className="celda celda-nombre">
                                              
                                             
                                                <div className="user-info">


<Avatar
    src={usuario.foto} 
    nombre={usuario.nombre_completo} 
    size="35px" 
    fontSize="0.8rem" 
/>




                                                    <Link to={`/usuario/${usuario.id}`} className="enlace-perfil">
                                                    <span>{usuario.nombre_completo}</span>

 </Link> 

                                                </div>


                                            </td>
                                            <td className="celda celda-rol">
                                                <span className="role-tag">{usuario.rol}</span>
                                            </td>
                                            <td className="celda celda-usuario">
                                                {/* @{usuario.email.split('@')[0]} */}
                                                {usuario.email}
                                            </td>
                                            <td className="celda celda-estado">
                                                <span className="badge badge-active">Activo</span>
                                            </td>
                                            <td className="celda celda-acciones">
                                                <div className="action-buttons">
                                                
                                                    <button
                                                        className="delete-link"
                                                        title="Desactivar"
                                                        onClick={() => desactivarUser(usuario.id, usuario.nombre_completo)}
                                                        style={{ border: 'none', background: 'none', cursor: 'pointer' }}
                                                    >
                                                        <i className="ph ph-user-minus"></i>
                                                    </button>
                                                  
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Paginacion
                        paginaActual={paginaActual}
                        totalPaginas={totalPaginas}
                        totalRegistros={totalRegistros}
                        indiceInicio={indiceInicio}
                        indiceFin={indiceFin}
                        paginasVisibles={paginasVisibles}
                        irAPagina={irAPagina}
                        anterior={anterior}
                        siguiente={siguiente}
                        etiqueta="usuarios"
                    />
                </div>
            </main>
        </div>
    );
};

export default Usuarios;