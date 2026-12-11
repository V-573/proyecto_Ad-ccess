import * as AuthService from './authService.js';
import * as UsuarioRepository from '../repositories/usuarioRepository.js';
import * as FamiliarRepository from '../repositories/familiarRepository.js';
import * as VehiculoRepository from '../repositories/vehiculoRepository.js';
import * as UnidadRepository from '../repositories/unidadRepository.js';
import { withTransaction } from '../utils/transaction.js';
import { normalizarPlaca } from '../utils/placa.js';
import { estadoParqueaderoVehiculo, normalizarTipoVehiculo } from '../utils/parqueadero.js';
import { AppError } from '../errors/AppError.js';

export const RELACIONES_FAMILIARES_PERMITIDAS = [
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

const normalizarRelacionFamiliar = (valor) => {
    if (!valor || typeof valor !== 'string') return null;
    const limpio = valor.trim();
    if (!limpio) return null;
    return RELACIONES_FAMILIARES_PERMITIDAS.find(
        (r) => r.toLowerCase() === limpio.toLowerCase()
    ) || null;
};

// --- FUNCIONES PRINCIPALES ---

export const buscarPorEmail = async (email) => {
    return UsuarioRepository.findByEmail(email);
};

export const listarTodos = async () => {
    return UsuarioRepository.findAll();
};

export const desactivar = async (id) => {
    const usuario = await UsuarioRepository.findById(id);

    if (!usuario || !usuario.activo) {
        throw new AppError('USUARIO_NO_ENCONTRADO', 404, 'Usuario no encontrado');
    }

    if (usuario.rol === 'admin') {
        const unidad = await UnidadRepository.findFirst();

        if (unidad && String(unidad.admin_id) === String(usuario.id)) {
            throw new AppError(
                'ADMIN_INICIAL',
                409,
                'No se puede desactivar al administrador inicial.'
            );
        }

        const otrosAdmins = await UsuarioRepository.countActiveAdmins(usuario.id);

        if (otrosAdmins === 0) {
            throw new AppError(
                'ULTIMO_ADMIN',
                409,
                'Debe quedar al menos un administrador activo.'
            );
        }
    }

    return UsuarioRepository.deactivate(id);
};

export const obtenerPorIdCompleto = async (id) => {
    const usuario = await UsuarioRepository.findById(id);
    if (!usuario) return null;

    let familiares = [];
    let vehiculos = [];
    let unidad = null;

    if (usuario.rol === 'propietario') {
        familiares = await FamiliarRepository.findByUsuarioId(id);
        vehiculos = (await VehiculoRepository.findByUsuarioId(id)).map((vehiculo) => ({
            ...vehiculo,
            dias_parqueadero: (vehiculo.dias_parqueadero || []).map(Number),
            ...estadoParqueaderoVehiculo(vehiculo),
        }));
    }

    if (usuario.rol === 'admin') {
        const unidadData = await UnidadRepository.findFirstDetalle();
        const conteoVehiculos = await VehiculoRepository.countByTipo();
        unidad = {
            nombre: unidadData?.nombre || null,
            num_casas: unidadData?.num_casas ?? 0,
            carros_propietarios: conteoVehiculos?.carros ?? 0,
            motos_propietarios: conteoVehiculos?.motos ?? 0,
            total_vehiculos_propietarios: conteoVehiculos?.total ?? 0,
        };
    }

    return { ...usuario, familiares, vehiculos, unidad };
};

const validarLimitePropietarios = async (client, excludeId = null) => {
    const unidad = await UnidadRepository.findFirstForUpdate(client);
    const limite = Number(unidad?.num_casas);

    if (!Number.isInteger(limite) || limite <= 0) return;

    const totalPropietarios = await UsuarioRepository.countActivePropietarios(excludeId, client);
    if (totalPropietarios >= limite) {
        throw new AppError(
            'LIMITE_CASAS_ALCANZADO',
            409,
            `Ya se alcanzó el número máximo de casas configuradas (${limite}).`
        );
    }
};

export const crearUsuarioCompleto = async (datos, archivos) => {
    const {
        nombre_completo,
        identificacion,
        email,
        telefono,
        password,
        rol,
        casa_apto,
        familia,
        vehiculos,
    } = datos;

    const valorCasa = (rol === 'propietario' && casa_apto?.trim()) ? casa_apto : null;
    const hashedPassword = await AuthService.encriptarPassword(password);
    const fotoPath = archivos?.['foto'] ? `/uploads/${archivos['foto'][0].filename}` : null;

    await withTransaction(async (client) => {
        if (rol === 'propietario') {
            await validarLimitePropietarios(client);
        }

        if (valorCasa && await UsuarioRepository.existsByCasa(valorCasa, null, client)) {
            throw new AppError(
                'CASA_DUPLICADA',
                400,
                'La casa o apartamento ya está registrada'
            );
        }

        const nuevo = await UsuarioRepository.create({
            nombre_completo,
            identificacion,
            email,
            telefono,
            password: hashedPassword,
            rol,
            foto: fotoPath,
            casa_apto: valorCasa,
        }, client);

        if (rol === 'propietario') {
            await gestionarFamiliares(client, nuevo.id, familia, archivos?.['fotosFamiliares'], false);
            await gestionarVehiculos(client, nuevo.id, vehiculos, false);
        }
    });
};

export const completarConfiguracion = async (datos, archivos, adminId) => {
    const {
        nombre_completo,
        identificacion,
        email,
        telefono,
        unidad_nombre,
        num_casas,
        parqueaderos,
        parqueaderos_carros,
        parqueaderos_motos,
        password,
    } = datos;

    const parsearCupo = (valor, nombre) => {
        if (valor === undefined || valor === null || valor === '') return 0;

        const numero = Number(valor);

        if (!Number.isInteger(numero) || numero < 0) {
            throw new AppError(
                'PARQUEADEROS_INVALIDOS',
                400,
                `Los parqueaderos de ${nombre} deben ser un número entero mayor o igual a 0.`
            );
        }

        return numero;
    };

    // Compatibilidad: si llega el campo antiguo, se interpreta como carros.
    const carros = parsearCupo(
        parqueaderos_carros !== undefined ? parqueaderos_carros : parqueaderos,
        'carros'
    );
    const motos = parsearCupo(parqueaderos_motos, 'motos');

    if (carros + motos <= 0) {
        throw new AppError(
            'PARQUEADEROS_INVALIDOS',
            400,
            'Debe configurar al menos un parqueadero de carros o motos.'
        );
    }

    const fotoPath = archivos?.['foto'] ? `/uploads/${archivos['foto'][0].filename}` : null;
    const hashedPassword = await AuthService.encriptarPassword(password);

    await withTransaction(async (client) => {
        await UsuarioRepository.updateConfiguracion(adminId, {
            nombre_completo,
            identificacion,
            email,
            telefono,
            password: hashedPassword,
            foto: fotoPath,
        }, client);

        await UnidadRepository.create({
            nombre: unidad_nombre,
            num_casas,
            parqueaderos_carros: carros,
            parqueaderos_motos: motos,
            parqueaderos_totales: carros + motos,
            admin_id: adminId,
        }, client);
    });
};

export const actualizar = async (id, datos, archivos) => {
    const {
        nombre_completo,
        email,
        rol,
        casa_apto,
        identificacion,
        telefono,
        familia,
        vehiculos,
        fotoActual,
    } = datos;

    const valorCasa = (rol === 'propietario' && casa_apto?.trim()) ? casa_apto : null;

    // fotoActual: campo enviado por el frontend al editar sin cambiar imagen.
    let rutaFoto = fotoActual || (typeof datos.foto === 'string' ? datos.foto : null);
    if (archivos && archivos['foto']) {
        rutaFoto = `/uploads/${archivos['foto'][0].filename}`;
    }

    await withTransaction(async (client) => {
        if (rol === 'propietario') {
            await validarLimitePropietarios(client, id);
        }

        if (valorCasa && await UsuarioRepository.existsByCasa(valorCasa, id, client)) {
            throw new AppError(
                'CASA_DUPLICADA',
                400,
                'La casa o apartamento ya está registrada'
            );
        }

        await UsuarioRepository.update(id, {
            nombre_completo,
            email,
            telefono,
            rol,
            casa_apto: valorCasa,
            identificacion,
            foto: rutaFoto,
        }, client);

        if (rol === 'propietario') {
            await gestionarFamiliares(client, id, familia, archivos?.['fotosFamiliares'], true);
            await gestionarVehiculos(client, id, vehiculos, true);
        }
    });
};

export const gestionarFamiliares = async (client, usuarioId, familiaData, archivosFotos, esEdicion = false) => {
    if (!familiaData) return;

    const miembros = typeof familiaData === 'string' ? JSON.parse(familiaData) : familiaData;

    if (esEdicion) {
        const idsQueSeQuedan = miembros
            .map(f => parseInt(f.id))
            .filter(id => !isNaN(id));

        if (idsQueSeQuedan.length > 0) {
            await FamiliarRepository.deleteExcept(usuarioId, idsQueSeQuedan, client);
        } else {
            await FamiliarRepository.deleteAll(usuarioId, client);
        }
    }

    const fotosFamiliares = archivosFotos || [];
    let fotoIndex = 0;

    for (let f of miembros) {
        const relacion = normalizarRelacionFamiliar(f.relacion);
        if (!relacion) {
            throw new AppError(
                'RELACION_INVALIDA',
                400,
                'Selecciona una relación válida para cada familiar'
            );
        }

        let rutaFotoFinal = f.foto || null;

        if (f.tieneNuevaFoto && fotosFamiliares[fotoIndex]) {
            rutaFotoFinal = `/uploads/${fotosFamiliares[fotoIndex].filename}`;
            fotoIndex++;
        }

        if (esEdicion && f.id) {
            await FamiliarRepository.update({
                id: f.id,
                usuario_id: usuarioId,
                nombre: f.nombre,
                identificacion: f.identificacion,
                relacion,
                foto: rutaFotoFinal,
            }, client);
        } else {
            await FamiliarRepository.create({
                usuario_id: usuarioId,
                nombre: f.nombre,
                identificacion: f.identificacion,
                relacion,
                foto: rutaFotoFinal,
            }, client);
        }
    }
};

export const gestionarVehiculos = async (client, usuarioId, vehiculosData, esEdicion = false) => {
    if (!vehiculosData) return;

    const autos = typeof vehiculosData === 'string' ? JSON.parse(vehiculosData) : vehiculosData;

    if (esEdicion) {
        const idsVehiculos = autos.map(v => parseInt(v.id)).filter(id => !isNaN(id));

        if (idsVehiculos.length > 0) {
            await VehiculoRepository.deleteExcept(usuarioId, idsVehiculos, client);
        } else {
            await VehiculoRepository.deleteAll(usuarioId, client);
        }
    }

    const placasEnviadas = new Set();

    for (let v of autos) {
        const placa = normalizarPlaca(v.placa);

        if (!placa) {
            throw new AppError('PLACA_REQUERIDA', 400, 'La placa del vehículo es obligatoria');
        }

        if (placasEnviadas.has(placa)) {
            throw new AppError('PLACA_DUPLICADA', 409, 'La placa está repetida en el formulario');
        }

        placasEnviadas.add(placa);

        const existePlaca = await VehiculoRepository.existsByPlaca(
            placa,
            v.id ? parseInt(v.id) : null,
            client
        );

        if (existePlaca) {
            throw new AppError('PLACA_DUPLICADA', 409, 'La placa ya está registrada');
        }

        if (esEdicion && v.id) {
            await VehiculoRepository.update({
                id: v.id,
                usuario_id: usuarioId,
                placa,
                tipo: normalizarTipoVehiculo(v.tipo),
                color: v.color,
            }, client);
        } else {
            await VehiculoRepository.create({
                usuario_id: usuarioId,
                placa,
                tipo: normalizarTipoVehiculo(v.tipo),
                color: v.color,
            }, client);
        }
    }
};

export const buscarPropietarioPorFiltro = async (termino) => {
    return UsuarioRepository.searchPropietarios(termino);
};
