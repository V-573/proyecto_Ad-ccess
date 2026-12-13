# DECISIONS.md — Decisiones vigentes

> Solo decisiones activas. Eliminar o reemplazar las obsoletas.

## 2026-12-10 — Historial unificado y novedades de parqueadero
- Decisión: el historial general une visitas y movimientos de parqueadero, con `fuente` y `origen`.
- Decisión: `disponibles` es el valor de cupos no residentes; el porcentaje muestra cupos comprometidos (`total - disponibles`).
- Decisión: un vehículo externo con observación genera una novedad en la minuta en la misma transacción.
- Decisión: las visitas pueden dirigirse a “Administración” sin propietario (`usuario_visitado_id = NULL`).
- Decisión: la lista de Visitantes muestra también los vehículos activos de Parqueadero, sin crear visitas ficticias.
- Decisión: el botón Salida cierra la visita o el movimiento de parqueadero según su `fuente`.
- Motivo: evitar historiales incompletos, porcentajes contradictorios y perder la novedad de un vehículo nuevo.
- Consecuencia: no requiere cambios de esquema; las consultas de visitantes usan `LEFT JOIN`.

## 2026-12-10 — Parqueadero global con registro de moto sin cupo
- Decisión: la disponibilidad es una cifra global: `total - reservados - externos_dentro - visitantes_dentro`.
- Decisión: `unidades_residenciales` configura `parqueaderos_carros` y `parqueaderos_motos`; `parqueaderos_totales` es la suma.
- Decisión: motos es opcional (vacío = 0). El desglose por tipo es informativo, no limita por separado.
- Decisión: carro siempre ocupa cupo; moto ocupa cupo solo si hay parqueadero de motos. Si no, se registra el ingreso sin ocupar cupo.
- Decisión: se guarda `ocupa_cupo` en movimientos y registros de acceso para que el cálculo no cambie si luego se edita la capacidad.
- Decisión: la regla de moto aplica a propietarios, externos y visitantes; el tipo Carro/Moto siempre es seleccionable.
- Decisión: los vehículos de usuarios eliminados no aparecen ni reservan cupo; sus movimientos activos se conservan para registrar salida.
- Decisión: el admin puede editar la capacidad desde Parqueadero; no puede dejarla por debajo de la ocupación actual.
- Motivo: hay unidades donde el visitante en moto parquea en el asignado del propietario y solo debe quedar el registro.

## 2026-12-10 — Parqueadero con cupos reservados y rotación
- Decisión: los cupos de propietarios habilitados se reservan; externos y visitantes usan `cupos_no_residentes`.
- Decisión: rotación por días ISO en `vehiculo_dias_parqueadero` más interruptor `vehiculos.parqueadero_activo`, administrado solo por el admin.
- Decisión: la salida del vehículo de un visitante desde Parqueadero cierra el vehículo y la visita
  (`fecha_salida_vehiculo` y `fecha_salida`), para reflejarla en todos los módulos.
- Motivo: evitar que un visitante ocupe el cupo de un residente y permitir rotación por falta de parqueaderos.
- Consecuencia: desactivar un vehículo libera su cupo; el conserje solo registra movimientos permitidos.

## 2026-12-09 — Backend en 3 capas
- Decisión: `routes -> controllers -> services -> repositories`.
- Motivo: legibilidad y separación de responsabilidades.
- Descartado: 4 capas con DAO separado (duplicaría repositories en este tamaño).

## 2026-12-09 — PostgreSQL con `pg`, sin ORM
- Decisión: mantener `pg` y SQL parametrizado.
- Motivo: simplicidad y control; el proyecto no requiere ORM.

## 2026-12-09 — Paginación en cliente
- Decisión: 10 registros por página en Minuta, Visitantes e Historial.
- Motivo: los endpoints devuelven la lista completa; suficiente para el volumen actual.

## 2026-12-09 — Relaciones familiares predefinidas
- Decisión: lista cerrada de relaciones; “Otro” sin texto libre.
- Motivo: consistencia de datos y validación frontend/backend.

## 2026-12-09 — “Seguridad” visible con compatibilidad de rol
- Decisión: mostrar “Seguridad” en la UI y aceptar `conserje` y `seguridad` en permisos.
- Motivo: evitar romper usuarios existentes sin migrar la BD.
- Pendiente: `UPDATE usuarios SET rol='seguridad' WHERE rol='conserje'` (requiere aprobación).

## 2026-12-09 — Errores de negocio tipados
- Decisión: `AppError` con `code`, `status` y `message`; `errorMiddleware` centraliza la respuesta.
- Motivo: evitar comparar strings y unificar el manejo de errores.

## 2026-12-09 — Transacciones centralizadas
- Decisión: helper `withTransaction(callback)`; los repositorios aceptan `client` opcional.
- Motivo: eliminar `BEGIN/COMMIT/ROLLBACK/release` repetidos.

## 2026-12-09 — Permisos en una sola fuente
- Decisión: `permitirRoles` vive únicamente en `middlewares/authMiddleware.js`.
- Motivo: evitar copias locales con comportamientos distintos.

## 2026-12-09 — Permisos de usuarios
- Decisión: `GET /usuario/:id` permite admin o el propio usuario; `PUT` y `DELETE` solo admin.
- Motivo: cerrar el acceso libre a datos de cualquier usuario sin romper “Mi Perfil”.
- Consecuencia: `GET /usuarios` sigue siendo exclusivo de admin; el borrado inexistente responde `404`.

## 2026-12-09 — Auth y usuarios separados
- Decisión: `authRoutes` (login/configuración) y `usuarioRoutes` (CRUD) comparten el prefijo `/api/auth`.
- Motivo: separar responsabilidades sin cambiar las rutas que consume el frontend.

## 2026-12-09 — Baja lógica de usuarios
- Decisión: “eliminar” un usuario lo desactiva (`activo = false`, `fecha_baja`), sin borrar la fila.
- Motivo: las visitas y la minuta lo referencian; un borrado real pierde historial o falla por FK.
- Consecuencia: el historial se conserva, la casa puede reutilizarse y no se puede desactivar al admin inicial ni al último admin activo.
- Migración: `db_distribucion/migraciones/2026-12-09_baja_logica_usuarios.sql`.

## 2026-12-09 — Local primero, nube después
- Decisión: configuración por variables de entorno y SQL aislado en repositories.
- Motivo: permitir migrar a Postgres gestionado sin reescribir lógica.

## 2026-12-13 — Distribución sin datos de prueba
- Decisión: el repositorio incluye esquema (`db_distribucion/esquema.sql`), migraciones y un seed de administrador; no incluye usuarios, visitas, vehículos, minuta ni fotos de prueba.
- Motivo: permitir instalar el proyecto sin exponer datos personales y sin arrastrar información desechable.
- Consecuencia: el primer administrador se crea con `ADMIN_*` (`backend/seed.js`) y el resto de datos se genera desde la aplicación.

## 2026-12-13 — Migraciones automáticas en Docker
- Decisión: la imagen de PostgreSQL copia el esquema y ejecuta `db_distribucion/migraciones/*.sql` en orden alfabético; los archivos usan prefijo numérico (`_01_`, `_02_`, `_03_`).
- Motivo: evitar que una instalación nueva quede sin tablas o columnas y evitar dependencias rotas por orden.
- Límite: los scripts de inicialización solo corren con el volumen vacío; en bases existentes las migraciones se aplican manualmente.

## 2026-12-13 — Imágenes sin secretos ni archivos locales
- Decisión: `backend/.dockerignore` y `Frontend/ad_ccess/.dockerignore` excluyen `.env`, `node_modules`, `dist` y `uploads`.
- Motivo: no hornear credenciales, fotos ni dependencias locales dentro de las imágenes.
- Consecuencia: los valores se inyectan con `env_file`/`environment` y los uploads se crean en tiempo de ejecución.
