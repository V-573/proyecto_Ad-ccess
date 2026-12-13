import { useCallback, useEffect, useState } from 'react';
import {
    obtenerEstadoParqueadero,
    listarGestion,
    registrarEntrada as registrarEntradaAcceso,
    registrarSalida as registrarSalidaAcceso,
    buscarPropietario as buscarPropietarioApi,
} from '../api/accesoApi';
import { registrarSalida as registrarSalidaParqueadero } from '../api/parqueaderoApi';
import { getApiErrorMessage } from '../utils/apiError';
import { notifyError, notifySuccess } from '../utils/feedback';

const FORMULARIO_INICIAL = {
    nombre: '',
    identificacion: '',
    usuario_visitado_id: '',
    motivo: 'personal',
    observaciones: '',
    nombrePropietario: '',
    tiene_vehiculo: false,
    placa_vehiculo: '',
    tipo_vehiculo: 'carro',
};

const PARQUEADERO_INICIAL = {
    total: 0,
    ocupados: 0,
    disponibles: 0,
    cupos_no_residentes: 0,
    tipos: {
        carro: { total: 0, dentro: 0, ocupados: 0, sin_cupo: 0 },
        moto: { total: 0, dentro: 0, ocupados: 0, sin_cupo: 0 },
    },
};

const useVisitantes = () => {
    const [visitantes, setVisitantes] = useState([]);
    const [resultadosPropietarios, setResultadosPropietarios] = useState([]);
    const [parqueadero, setParqueadero] = useState(PARQUEADERO_INICIAL);
    const [nuevoVisitante, setNuevoVisitante] = useState(FORMULARIO_INICIAL);

    const actualizarCupos = useCallback(async () => {
        try {
            const { data } = await obtenerEstadoParqueadero();
            setParqueadero(data);
        } catch (error) {
            console.error('Error al cargar parqueaderos', error);
        }
    }, []);

    const cargarVisitantesActivos = useCallback(async () => {
        try {
            const { data } = await listarGestion();
            setVisitantes(data);
        } catch {
            console.error('Error al cargar visitantes');
        }
    }, []);

    useEffect(() => {
        let activo = true;
        const cargarInicial = async () => {
            try {
                const [resGestion, resParqueadero] = await Promise.all([
                    listarGestion(),
                    obtenerEstadoParqueadero(),
                ]);
                if (!activo) return;
                setVisitantes(resGestion.data);
                setParqueadero(resParqueadero.data);
            } catch (error) {
                console.error('Error al cargar datos de visitantes', error);
            }
        };
        cargarInicial();
        return () => { activo = false; };
    }, []);

    const seleccionarPropietario = (p) => {
        setNuevoVisitante((prev) => ({
            ...prev,
            usuario_visitado_id: p.id,
            nombrePropietario: `${p.nombre_completo} (${p.casa_apto})`,
        }));
        setResultadosPropietarios([]);
    };

    const esAdministracion = nuevoVisitante.motivo === 'administracion';

    const cuposNoResidentes = parqueadero.disponibles ?? parqueadero.cupos_no_residentes ?? 0;
    const porcentajeComprometido = parqueadero.porcentaje_comprometido ?? (
        parqueadero.total > 0
            ? Math.round(((parqueadero.total - cuposNoResidentes) / parqueadero.total) * 100)
            : 0
    );
    const hayMotos = (parqueadero.tipos?.moto?.total ?? 0) > 0;
    // Carro siempre ocupa cupo; moto solo si hay parqueadero de motos configurado.
    const tipoOcupaCupo = nuevoVisitante.tipo_vehiculo === 'carro' || hayMotos;
    const sinCupo = cuposNoResidentes <= 0;
    // Sin parqueadero de motos, la moto se registra sin ocupar cupo.
    const sinCupoVehiculo = sinCupo && hayMotos;

    const registrarEntrada = async () => {
        if (!esAdministracion && !nuevoVisitante.usuario_visitado_id) {
            notifyError('Selecciona un propietario para continuar.');
            return false;
        }

        if (nuevoVisitante.tiene_vehiculo && tipoOcupaCupo && sinCupo) {
            notifyError('No se puede registrar el ingreso porque no hay cupo disponible para parqueadero vehicular.');
            return false;
        }

        // Mapeamos los nombres del estado a los nombres que espera la DB
        const datosAEnviar = {
            nombre_visitante: nuevoVisitante.nombre,
            identificacion_visitante: nuevoVisitante.identificacion,
            usuario_visitado_id: esAdministracion ? null : nuevoVisitante.usuario_visitado_id,
            destino_administracion: esAdministracion,
            motivo: nuevoVisitante.motivo,
            observaciones: nuevoVisitante.observaciones,
            tiene_vehiculo: nuevoVisitante.tiene_vehiculo,
            placa_vehiculo: nuevoVisitante.tiene_vehiculo ? nuevoVisitante.placa_vehiculo : null,
            tipo_vehiculo: nuevoVisitante.tiene_vehiculo ? nuevoVisitante.tipo_vehiculo : null,
        };

        try {
            await registrarEntradaAcceso(datosAEnviar);
            notifySuccess('Entrada registrada con éxito');
            setNuevoVisitante(FORMULARIO_INICIAL);
            await cargarVisitantesActivos();
            await actualizarCupos();
            return true;
        } catch (error) {
            console.error('Error detallado:', error.response?.data || error);
            notifyError(getApiErrorMessage(error, 'Error al registrar'));
            return false;
        }
    };

    const registrarSalida = async (registro) => {
        try {
            if (registro.fuente === 'movimiento_parqueadero') {
                // Los vehículos registrados desde Parqueadero se cierran por placa.
                await registrarSalidaParqueadero({
                    placa: registro.placa_vehiculo,
                });
            } else {
                await registrarSalidaAcceso(registro.id);
            }

            await cargarVisitantesActivos(); // Quita al visitante de la tabla
            await actualizarCupos();          // Libera el espacio en el widget
        } catch (error) {
            // Si es 404, significa que ya se le había dado salida
            if (error.response?.status === 404) {
                cargarVisitantesActivos();
            } else {
                notifyError(getApiErrorMessage(error, 'Error al registrar salida'));
            }
        }
    };

    const buscarPropietario = async (termino) => {
        setNuevoVisitante((prev) => ({
            ...prev,
            nombrePropietario: termino,
            usuario_visitado_id: '',
        }));
        if (termino.length < 2) return setResultadosPropietarios([]);

        try {
            const { data } = await buscarPropietarioApi(termino);
            setResultadosPropietarios(data);
        } catch {
            console.error('Error buscando propietario');
        }
    };

    const cambiarMotivo = (motivo) => {
        setNuevoVisitante((prev) => ({
            ...prev,
            motivo,
            usuario_visitado_id: motivo === 'administracion' ? '' : prev.usuario_visitado_id,
            nombrePropietario: motivo === 'administracion' ? '' : prev.nombrePropietario,
        }));
        if (motivo === 'administracion') setResultadosPropietarios([]);
    };

    const actualizarCampo = (campo, valor) => {
        setNuevoVisitante((prev) => ({ ...prev, [campo]: valor }));
    };

    return {
        visitantes,
        nuevoVisitante,
        resultadosPropietarios,
        parqueadero,
        cuposNoResidentes,
        porcentajeComprometido,
        tipoOcupaCupo,
        sinCupo,
        sinCupoVehiculo,
        esAdministracion,
        actualizarCampo,
        seleccionarPropietario,
        registrarEntrada,
        registrarSalida,
        buscarPropietario,
        cambiarMotivo,
    };
};

export default useVisitantes;
