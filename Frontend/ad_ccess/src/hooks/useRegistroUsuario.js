import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { urlArchivo } from '../api/axios';
import { obtenerUsuario, actualizarUsuario, registrarUsuario } from '../api/usuariosApi';
import { getApiErrorMessage } from '../utils/apiError';
import { notifyError, notifySuccess } from '../utils/feedback';

export const RELACIONES_FAMILIARES = [
    'Hijo(a)',
    'Padre',
    'Madre',
    'Hermano(a)',
    'Esposo(a)',
    'Sobrino(a)',
    'Abuelo(a)',
    'Nieto(a)',
    'Tío(a)',
    'Cuñado(a)',
    'Amigo(a)',
    'Otro'
];

const normalizarRelacion = (valor) => {
    if (!valor || typeof valor !== 'string') return '';
    const limpio = valor.trim();
    if (!limpio) return '';
    const canonica = RELACIONES_FAMILIARES.find(
        (r) => r.toLowerCase() === limpio.toLowerCase()
    );
    if (canonica) return canonica;

    const mapa = {
        'hijo': 'Hijo(a)',
        'hija': 'Hijo(a)',
        'hijo/a': 'Hijo(a)',
        'hermano': 'Hermano(a)',
        'hermana': 'Hermano(a)',
        'esposo': 'Esposo(a)',
        'esposa': 'Esposo(a)',
        'conyuge': 'Esposo(a)',
        'cónyuge': 'Esposo(a)',
        'sobrino': 'Sobrino(a)',
        'sobrina': 'Sobrino(a)',
        'abuelo': 'Abuelo(a)',
        'abuela': 'Abuelo(a)',
        'nieto': 'Nieto(a)',
        'nieta': 'Nieto(a)',
        'tio': 'Tío(a)',
        'tío': 'Tío(a)',
        'tia': 'Tío(a)',
        'tía': 'Tío(a)',
        'cunado': 'Cuñado(a)',
        'cunada': 'Cuñado(a)',
        'cuñado': 'Cuñado(a)',
        'cuñada': 'Cuñado(a)',
        'amigo': 'Amigo(a)',
        'amiga': 'Amigo(a)'
    };

    return mapa[limpio.toLowerCase()] || 'Otro';
};

const FORM_INICIAL = {
    nombre_completo: '',
    identificacion: '',
    email: '',
    telefono: '',
    password: '',
    confirmPassword: '',
    casa_apto: ''
};

const MIEMBRO_INICIAL = { nombre: '', identificacion: '', relacion: '' };
const VEHICULO_INICIAL = { placa: '', tipo: 'carro', color: '' };

const useRegistroUsuario = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = Boolean(id);

    const [rolSeleccionado, setRolSeleccionado] = useState('admin');
    const [formData, setFormData] = useState(FORM_INICIAL);
    const [foto, setFoto] = useState(null);
    const [preview, setPreview] = useState(null);

    const [miembros, setMiembros] = useState([]);
    const [nuevoMiembro, setNuevoMiembro] = useState(MIEMBRO_INICIAL);
    const [fotoFamiliar, setFotoFamiliar] = useState(null);
    const [previewFamiliar, setPreviewFamiliar] = useState(null);

    const [vehiculos, setVehiculos] = useState([]);
    const [nuevoVehiculo, setNuevoVehiculo] = useState(VEHICULO_INICIAL);

    const cambiarRol = (rol) => {
        setRolSeleccionado(rol);
        if (rol !== 'propietario') {
            setMiembros([]);
            setVehiculos([]);
            setFormData(prev => ({ ...prev, casa_apto: '' }));
        }
    };

    useEffect(() => {
        if (!isEditMode) return;
        const cargarDatosUsuario = async () => {
            try {
                const res = await obtenerUsuario(id);
                const u = res.data;

                setRolSeleccionado(u.rol);
                setFormData({
                    nombre_completo: u.nombre_completo || '',
                    identificacion: u.identificacion || '',
                    email: u.email || '',
                    telefono: u.telefono || '',
                    password: '',
                    confirmPassword: '',
                    casa_apto: u.casa_apto || ''
                });

                if (u.foto) setPreview(urlArchivo(u.foto));
                if (u.familiares) {
                    setMiembros(u.familiares.map((f) => ({
                        ...f,
                        relacion: normalizarRelacion(f.relacion) || 'Otro'
                    })));
                }
                if (u.vehiculos) setVehiculos(u.vehiculos);
            } catch (error) {
                console.error('Error al cargar datos:', error);
            }
        };
        cargarDatosUsuario();
    }, [id, isEditMode]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFotoPrincipal = (file) => {
        setFoto(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleFotoFamiliar = (file) => {
        setFotoFamiliar(file);
        setPreviewFamiliar(URL.createObjectURL(file));
    };

    const agregarMiembro = () => {
        if (!nuevoMiembro.nombre || !nuevoMiembro.identificacion) return notifyError('Nombre e identificación son obligatorios');
        if (!nuevoMiembro.relacion) return notifyError('Selecciona la relación del familiar');

        setMiembros([...miembros, { ...nuevoMiembro, fotoArchivo: fotoFamiliar, preview: previewFamiliar }]);
        setNuevoMiembro(MIEMBRO_INICIAL);
        setFotoFamiliar(null);
        setPreviewFamiliar(null);
    };

    const eliminarMiembro = (index) => {
        setMiembros(miembros.filter((_, idx) => idx !== index));
    };

    const agregarVehiculo = () => {
        if (!nuevoVehiculo.placa) return;
        setVehiculos([...vehiculos, nuevoVehiculo]);
        setNuevoVehiculo(VEHICULO_INICIAL);
    };

    const eliminarVehiculo = (index) => {
        setVehiculos(vehiculos.filter((_, idx) => idx !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password && formData.password !== formData.confirmPassword) {
            return notifyError('Las contraseñas no coinciden');
        }

        const data = new FormData();
        data.append('nombre_completo', formData.nombre_completo);
        data.append('identificacion', formData.identificacion);
        data.append('email', formData.email);
        data.append('telefono', formData.telefono);
        data.append('rol', rolSeleccionado);

        if (rolSeleccionado === 'propietario') {
            data.append('casa_apto', formData.casa_apto || '');

            const miembrosLimpios = miembros.map(m => ({
                id: m.id || null,
                nombre: m.nombre,
                identificacion: m.identificacion,
                relacion: m.relacion,
                foto: m.foto,
                tieneNuevaFoto: Boolean(m.fotoArchivo)
            }));

            data.append('familia', JSON.stringify(miembrosLimpios));
            data.append('vehiculos', JSON.stringify(vehiculos));

            miembros.forEach((m) => {
                if (m.fotoArchivo && m.fotoArchivo instanceof File) {
                    data.append('fotosFamiliares', m.fotoArchivo);
                }
            });
        }

        if (foto) {
            data.append('foto', foto);
        } else if (isEditMode && preview) {
            const rutaRelativa = preview.startsWith('http') ? new URL(preview).pathname : preview;
            data.append('fotoActual', rutaRelativa);
        }

        if (formData.password) {
            data.append('password', formData.password);
        }

        try {
            if (isEditMode) {
                await actualizarUsuario(id, data);
                notifySuccess('Usuario actualizado con éxito');
                navigate('/usuarios');
            } else {
                await registrarUsuario(data);
                notifySuccess('Usuario registrado con éxito');
                navigate('/usuarios');
            }
        } catch (error) {
            console.error(error);
            notifyError(getApiErrorMessage(error, 'Error en la operación'));
        }
    };

    return {
        isEditMode,
        rolSeleccionado,
        setRolSeleccionado: cambiarRol,
        formData,
        preview,
        miembros,
        nuevoMiembro,
        setNuevoMiembro,
        previewFamiliar,
        vehiculos,
        nuevoVehiculo,
        setNuevoVehiculo,
        handleChange,
        handleFotoPrincipal,
        handleFotoFamiliar,
        agregarMiembro,
        eliminarMiembro,
        agregarVehiculo,
        eliminarVehiculo,
        handleSubmit,
        navigate,
    };
};

export default useRegistroUsuario;
