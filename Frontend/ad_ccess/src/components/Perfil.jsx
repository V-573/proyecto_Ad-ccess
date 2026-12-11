import React, { useEffect, useState } from 'react';
import clienteAxios from '../api/axios';
import Avatar from './Avatar';

const Perfil = () => {
    const [perfil, setPerfil] = useState(null);
    const [cargando, setCargando] = useState(true);

    const ESTADOS_PARQUEADERO = {
        habilitado: 'Parqueadero habilitado hoy',
        siempre: 'Parqueadero habilitado todos los días',
        fuera_turno: 'Fuera de turno hoy',
        desactivado: 'Desactivado por administración',
    };

    useEffect(() => {
        const obtenerDatosPerfil = async () => {
            try {
                const storageUser = JSON.parse(localStorage.getItem('usuario'));
                const token = localStorage.getItem('token');

                if (storageUser?.id) {
                    const res = await clienteAxios.get(`/auth/usuario/${storageUser.id}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setPerfil(res.data);
                }
            } catch (error) {
                console.error("Error al obtener perfil", error);
            } finally {
                setCargando(false);
            }
        };
        obtenerDatosPerfil();
    }, []);

    if (cargando) return <div style={{ padding: '20px' }}>Cargando datos del perfil...</div>;

    // Si no hay perfil, evitamos renderizar el Avatar para que no haya bucles
    if (!perfil) return <div style={{ padding: '20px' }}>No se pudo cargar la información.</div>;

    const familiares = Array.isArray(perfil.familiares) ? perfil.familiares : [];

    return (
        <div className="perfil-container">
            <h2 className="section-title">Mi Perfil</h2>

            <div className="perfil-card perfil-card--propio">
                <div className="perfil-foto">
                    <Avatar
                        src={perfil.foto || perfil.foto_url}
                        nombre={perfil.nombre_completo}
                        size="150px"
                        fontSize="3rem"
                    />
                </div>

                <div className="perfil-info">
                    <h3>{perfil.nombre_completo || perfil.nombre}</h3>
                    <p><strong>Rol:</strong> <span className="role-tag">{(perfil.rol || '').toUpperCase()}</span></p>
                    <p><strong>Email:</strong> {perfil.email}</p>
                    <p><strong>Teléfono:</strong> {perfil.telefono || 'No registrado'}</p>
                    <p><strong>Identificación:</strong> {perfil.identificacion || 'No registrado'}</p>
                    {perfil.casa_apto && <p><strong>Ubicación:</strong> {perfil.casa_apto}</p>}
                </div>
            </div>

            {perfil.rol === 'admin' && (
                <div className="perfil-seccion">
                    <h3>Información del conjunto residencial</h3>
                    <div className="perfil-unidad-grid">
                        <div className="perfil-unidad-item">
                            <span className="perfil-unidad-label">Nombre del conjunto</span>
                            <strong className="perfil-unidad-valor">{perfil.unidad?.nombre || 'No registrado'}</strong>
                        </div>
                        <div className="perfil-unidad-item">
                            <span className="perfil-unidad-label">Cantidad de casas</span>
                            <strong className="perfil-unidad-valor">{perfil.unidad?.num_casas ?? 0}</strong>
                        </div>
                        <div className="perfil-unidad-item">
                            <span className="perfil-unidad-label">Carros de propietarios</span>
                            <strong className="perfil-unidad-valor">{perfil.unidad?.carros_propietarios ?? 0}</strong>
                            <span className="perfil-unidad-detalle">
                                Motos: {perfil.unidad?.motos_propietarios ?? 0} · Total vehículos: {perfil.unidad?.total_vehiculos_propietarios ?? 0}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {perfil.rol === 'propietario' && (
                <div className="perfil-seccion">
                    <h3>Mi Grupo Familiar</h3>

                    {familiares.length > 0 ? (
                        <div className="familia-grid">
                            {familiares.map((familiar, index) => (
                                <div key={familiar.id || familiar.identificacion || index} className="familiar-card-mini">
                                    <Avatar
                                        src={familiar.foto}
                                        nombre={familiar.nombre}
                                        size="72px"
                                        fontSize="1.6rem"
                                    />
                                    <div className="familiar-info">
                                        <p className="familiar-nombre">{familiar.nombre || 'Sin nombre'}</p>
                                        <p className="familiar-relacion">{familiar.relacion || 'Sin relación'}</p>
                                        <p className="familiar-id">ID: {familiar.identificacion || 'No registrado'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="perfil-vacio">No hay integrantes registrados.</p>
                    )}
                </div>
            )}

            {perfil.rol === 'propietario' && (
                <div className="perfil-seccion">
                    <h3>Mis Vehículos</h3>

                    {perfil.vehiculos?.length > 0 ? (
                        <ul className="vehiculos-lista">
                            {perfil.vehiculos.map((vehiculo) => (
                                <li key={vehiculo.id || vehiculo.placa} className="vehiculo-item">
                                    <div className="vehiculo-datos">
                                        <strong>{vehiculo.placa}</strong>
                                        <span>
                                            {vehiculo.tipo === 'moto' ? 'Moto' : 'Carro'} · {vehiculo.color || 'Sin color'}
                                        </span>
                                    </div>
                                    <span className={`vehiculo-estado vehiculo-estado--${vehiculo.estado_parqueadero || 'desactivado'}`}>
                                        {ESTADOS_PARQUEADERO[vehiculo.estado_parqueadero] || 'Sin estado'}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="perfil-vacio">No hay vehículos registrados.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default Perfil;