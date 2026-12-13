import Sidebar from '../components/Sidebar';
import useRegistroUsuario from '../hooks/useRegistroUsuario';
import RegistroUsuarioForm from '../components/usuarios/RegistroUsuarioForm';

const RegistrarUsuario = () => {
    const registro = useRegistroUsuario();

    return (
        <div className="page-container">
            <Sidebar />
            <main className="layout-content-custom">
                <RegistroUsuarioForm {...registro} />
            </main>
        </div>
    );
};

export default RegistrarUsuario;
