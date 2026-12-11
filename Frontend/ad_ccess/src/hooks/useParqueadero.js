import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    obtenerEstado,
    listarMovimientos,
    listarVehiculos,
    registrarEntrada as registrarEntradaApi,
    registrarSalida as registrarSalidaApi,
    actualizarCapacidad as actualizarCapacidadApi,
    actualizarVehiculo as actualizarVehiculoApi,
} from '../api/parqueaderoApi';
import { buscarPropietario as buscarPropietarioApi } from '../api/accesoApi';
import { formatearFechaHora } from '../utils/fecha';
import { normalizarPlaca } from '../utils/placa';
import { getApiErrorMessage } from '../utils/apiError';
import { confirmAction } from '../utils/feedback';

export const DIAS = [
    { valor: 1, label: 'L' },
    { valor: 2, label: 'M' },
    { valor: 3, label: 'X' },
    { valor: 4, label: 'J' },
    { valor: 5, label: 'V' },
    { valor: 6, label: 'S' },
    { valor: 7, label: 'D' },
];

export const ETIQUETAS_ORIGEN = {
    propietario: 'Propietario',
    externo: 'Externo',
    visitante: 'Visitante',
};

export const ETIQUETAS_ESTADO = {
    habilitado: 'Habilitado hoy',
    siempre: 'Habilitado (todos los días)',
    fuera_turno: 'Fuera de turno hoy',
    desactivado: 'Desactivado por administración',
};

export const ETIQUETAS_TIPO = {
    carro: 'Carro',
    moto: 'Moto',
};

const ESTADO_TIPO_INICIAL = {
    total: 0,
    dentro: 0,
    ocupados: 0,
    sin_cupo: 0,
};

export const ESTADO_INICIAL = {
    total: 0,
    ocupados: 0,
    disponibles: 0,
    reservados: 0,
    activos_hoy: 0,
    propietarios_dentro: 0,
    externos_dentro: 0,
    visitantes_dentro: 0,
    cupos_no_residentes: 0,
    sobrecupo: false,
    tipos: {
        carro: { ...ESTADO_TIPO_INICIAL },
        moto: { ...ESTADO_TIPO_INICIAL },
    },
};

export const MENSAJE_SIN_CUPO = 'No se puede registrar el ingreso porque no hay cupo disponible para parqueadero vehicular.';

export { normalizarPlaca };
export const formatearFecha = (fecha) => formatearFechaHora(fecha) || '—';

export const diasVehiculo = (vehiculo) => (
    vehiculo.dias_parqueadero.length > 0
        ? vehiculo.dias_parqueadero
        : DIAS.map((d) => d.valor)
);

const useParqueadero = () => {
    const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
    const esAdmin = usuario?.rol?.toLowerCase() === 'admin';

    const [estado, setEstado] = useState(ESTADO_INICIAL);
    const [movimientos, setMovimientos] = useState([]);
    const [historial, setHistorial] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);
    const [tab, setTab] = useState('dentro');
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [aviso, setAviso] = useState(null);

    const [placa, setPlaca] = useState('');
    const [tipoVehiculo, setTipoVehiculo] = useState('carro');
    const [observaciones, setObservaciones] = useState('');
    const [propietario, setPropietario] = useState(null);
    const [busquedaPropietario, setBusquedaPropietario] = useState('');
    const [resultadosPropietarios, setResultadosPropietarios] = useState([]);
    const [busquedaVehiculos, setBusquedaVehiculos] = useState('');
    const [capacidad, setCapacidad] = useState({ carros: '', motos: '' });

    const mostrarAviso = (tipo, texto) => setAviso({ tipo, texto });

    const cargarDatos = useCallback(async () => {
        try {
            setCargando(true);
            const [resEstado, resMovimientos, resVehiculos] = await Promise.all([
                obtenerEstado(),
                listarMovimientos('activos'),
                listarVehiculos(),
            ]);

            setEstado(resEstado.data);
            setMovimientos(resMovimientos.data);
            setVehiculos(resVehiculos.data);
        } catch (error) {
            console.error('Error al cargar el parqueadero', error);
            mostrarAviso('error', getApiErrorMessage(error, 'No se pudo cargar el parqueadero.'));
        } finally {
            setCargando(false);
        }
    }, []);

    const cargarHistorial = useCallback(async () => {
        try {
            const { data } = await listarMovimientos('historial', 200);
            setHistorial(data);
        } catch (error) {
            console.error('Error al cargar el historial de parqueadero', error);
            mostrarAviso('error', getApiErrorMessage(error, 'No se pudo cargar el historial.'));
        }
    }, []);

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    useEffect(() => {
        if (tab === 'historial') {
            cargarHistorial();
        }
    }, [tab, cargarHistorial]);

    useEffect(() => {
        setCapacidad({
            carros: estado.tipos.carro.total,
            motos: estado.tipos.moto.total,
        });
    }, [estado.tipos.carro.total, estado.tipos.moto.total]);

    const placaNormalizada = normalizarPlaca(placa);

    const vehiculoDetectado = useMemo(
        () => vehiculos.find((v) => normalizarPlaca(v.placa) === placaNormalizada),
        [vehiculos, placaNormalizada]
    );

    const esExterno = placaNormalizada.length >= 3 && !vehiculoDetectado;

    const tipoSeleccionadoOcupaCupo = tipoVehiculo === 'carro' || estado.tipos.moto.total > 0;
    const vehiculoActualOcupaCupo = vehiculoDetectado
        ? (vehiculoDetectado.tipo === 'carro' || estado.tipos.moto.total > 0)
        : tipoSeleccionadoOcupaCupo;
    const sinCupoParaRegistro = placaNormalizada.length >= 3
        && vehiculoActualOcupaCupo
        && (vehiculoDetectado
            ? estado.ocupados >= estado.total
            : estado.disponibles <= 0);

    const vehiculosFiltrados = useMemo(() => {
        const termino = busquedaVehiculos.trim().toLowerCase();
        if (!termino) return vehiculos;

        return vehiculos.filter((v) => (
            v.placa?.toLowerCase().includes(termino)
            || ETIQUETAS_TIPO[v.tipo]?.toLowerCase().includes(termino)
            || v.propietario_nombre?.toLowerCase().includes(termino)
            || String(v.casa_apto || '').toLowerCase().includes(termino)
        ));
    }, [vehiculos, busquedaVehiculos]);

    const buscarPropietarios = async (texto) => {
        setBusquedaPropietario(texto);

        if (texto.trim().length < 2) {
            setResultadosPropietarios([]);
            return;
        }

        try {
            const { data } = await buscarPropietarioApi(texto.trim());
            setResultadosPropietarios(data);
        } catch (error) {
            console.error('Error al buscar propietarios', error);
            setResultadosPropietarios([]);
        }
    };

    const seleccionarPropietario = (seleccionado) => {
        setPropietario(seleccionado);
        setBusquedaPropietario(`${seleccionado.casa_apto || ''} - ${seleccionado.nombre_completo}`);
        setResultadosPropietarios([]);
    };

    const limpiarFormulario = () => {
        setPlaca('');
        setTipoVehiculo('carro');
        setObservaciones('');
        setPropietario(null);
        setBusquedaPropietario('');
        setResultadosPropietarios([]);
    };

    const registrarEntrada = async (event) => {
        event.preventDefault();

        if (!placaNormalizada) {
            mostrarAviso('error', 'Escribe la placa del vehículo.');
            return;
        }

        if (!vehiculoDetectado && !propietario) {
            mostrarAviso('error', 'Selecciona el apartamento o propietario relacionado.');
            return;
        }

        if (sinCupoParaRegistro) {
            mostrarAviso('error', MENSAJE_SIN_CUPO);
            return;
        }

        try {
            setGuardando(true);
            const cuerpo = {
                placa: placaNormalizada,
                observaciones: observaciones.trim(),
            };

            if (!vehiculoDetectado) {
                cuerpo.usuario_id = propietario.id;
                cuerpo.tipo_vehiculo = tipoVehiculo;
            }

            const { data } = await registrarEntradaApi(cuerpo);

            setEstado(data.estado);
            mostrarAviso('exito', `${placaNormalizada} registrado como ${ETIQUETAS_ORIGEN[data.movimiento.origen].toLowerCase()}.`);
            limpiarFormulario();
            await cargarDatos();
        } catch (error) {
            mostrarAviso('error', getApiErrorMessage(error, 'No se pudo registrar la entrada.'));
        } finally {
            setGuardando(false);
        }
    };

    const actualizarCapacidad = async (event) => {
        event.preventDefault();

        try {
            setGuardando(true);
            const { data } = await actualizarCapacidadApi({
                parqueaderos_carros: capacidad.carros,
                parqueaderos_motos: capacidad.motos,
            });

            setEstado(data.estado);
            mostrarAviso('exito', 'Capacidad del parqueadero actualizada.');
            await cargarDatos();
        } catch (error) {
            mostrarAviso('error', getApiErrorMessage(error, 'No se pudo actualizar la capacidad.'));
        } finally {
            setGuardando(false);
        }
    };

    const registrarSalida = async (placaSalida) => {
        if (!confirmAction(`¿Registrar la salida de ${placaSalida}?`)) return;

        try {
            setGuardando(true);
            const { data } = await registrarSalidaApi({
                placa: placaSalida,
            });

            setEstado(data.estado);
            const mensaje = data.origen === 'visitante'
                ? 'Vehículo de visitante retirado. La visita también quedó cerrada.'
                : `Salida de ${placaSalida} registrada.`;
            mostrarAviso('exito', mensaje);
            await cargarDatos();
            await cargarHistorial();
        } catch (error) {
            mostrarAviso('error', getApiErrorMessage(error, 'No se pudo registrar la salida.'));
        } finally {
            setGuardando(false);
        }
    };

    const actualizarVehiculo = async (vehiculo, cambios) => {
        try {
            setGuardando(true);
            const { data } = await actualizarVehiculoApi(vehiculo.id, cambios);

            setVehiculos((actuales) => actuales.map((v) => (v.id === data.id ? data : v)));
            await cargarDatos();
            mostrarAviso('exito', 'Estado de parqueadero actualizado.');
        } catch (error) {
            mostrarAviso('error', getApiErrorMessage(error, 'No se pudo actualizar el vehículo.'));
        } finally {
            setGuardando(false);
        }
    };

    const alternarActivo = (vehiculo) => {
        actualizarVehiculo(vehiculo, { parqueadero_activo: !vehiculo.parqueadero_activo });
    };

    const alternarDia = (vehiculo, dia) => {
        const actuales = vehiculo.dias_parqueadero.length > 0
            ? vehiculo.dias_parqueadero
            : DIAS.map((d) => d.valor);

        const nuevos = actuales.includes(dia)
            ? actuales.filter((d) => d !== dia)
            : [...actuales, dia].sort((a, b) => a - b);

        if (nuevos.length === 0) {
            mostrarAviso('error', 'Selecciona al menos un día o desactiva el vehículo.');
            return;
        }

        actualizarVehiculo(vehiculo, {
            dias: nuevos.length === DIAS.length ? [] : nuevos,
        });
    };

    return {
        esAdmin,
        estado,
        movimientos,
        historial,
        vehiculosFiltrados,
        tab,
        setTab,
        cargando,
        guardando,
        aviso,
        placa,
        setPlaca,
        tipoVehiculo,
        setTipoVehiculo,
        observaciones,
        setObservaciones,
        propietario,
        busquedaPropietario,
        resultadosPropietarios,
        busquedaVehiculos,
        setBusquedaVehiculos,
        capacidad,
        setCapacidad,
        vehiculoDetectado,
        esExterno,
        tipoSeleccionadoOcupaCupo,
        sinCupoParaRegistro,
        cargarDatos,
        buscarPropietarios,
        seleccionarPropietario,
        limpiarPropietario: () => { setPropietario(null); setBusquedaPropietario(''); },
        registrarEntrada,
        actualizarCapacidad,
        registrarSalida,
        actualizarVehiculo,
        alternarActivo,
        alternarDia,
    };
};

export default useParqueadero;
