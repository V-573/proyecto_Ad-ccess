# DECISIONS.md — Decisiones vigentes

> Solo decisiones activas. Eliminar o reemplazar las obsoletas.

## 2026-12-10 — Parqueadero separado por carros y motos
- Decisión: `unidades_residenciales` configura `parqueaderos_carros` y `parqueaderos_motos`; `parqueaderos_totales` es la suma.
- Decisión: motos es opcional (vacío = 0); si un tipo tiene 0 cupos queda deshabilitado.
- Decisión: los movimientos y visitantes guardan `tipo_vehiculo`; externos y visitantes con vehículo deben indicarlo.
- Decisión: los cupos reservados y no residentes se calculan por tipo.
- Decisión: los vehículos de usuarios eliminados no aparecen ni reservan cupo; sus movimientos activos se conservan para registrar salida.
- Decisión: el admin puede editar la capacidad desde la vista de Parqueadero; no puede dejarla por debajo de la ocupación actual.
- Motivo: la unidad necesita controlar motos y carros por separado y no todos los conjuntos tienen parqueadero de motos.

## 2026-12-10 — Parqueadero con cupos reservados y rotación
- Decisión: los cupos de propietarios habilitados se reservan; externos y visitantes usan `cupos_no_residentes`.
- Decisión: rotación por días ISO en `vehiculo_dias_parqueadero` más interruptor `vehiculos.parqueadero_activo`, administrado solo por el admin.
- Decisión: el vehículo de un visitante se controla con `registros_acceso.fecha_salida_vehiculo`, independiente de la salida de la visita.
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
