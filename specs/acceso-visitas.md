# Spec: Acceso y Visitantes

## Endpoints — base `/api/acceso`
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| POST | `/entrada` | admin, conserje | Registra entrada |
| PUT | `/salida/:id` | admin, conserje | Registra salida |
| GET | `/estado-parqueadero` | admin, conserje, propietario | Cupos |
| GET | `/historial` | admin, conserje | Historial completo |
| GET | `/buscar-propietario?q=` | admin, conserje | Busca propietario |
| GET | `/resumen-inicio` | admin, conserje | Presentes para dashboard |
| GET | `/lista-gestion` | admin, conserje | Visitantes activos (detallado) |
| GET | `/activos` | admin, conserje | Visitantes activos (reducido) |

## Reglas de negocio
- `entrada` guarda `conserje_id` = usuario autenticado.
- Motivos permitidos: `personal`, `trabajador`, `domicilio`, `mantenimiento`.
- El formulario de entrada ofrece los cuatro motivos.
- Un motivo fuera de la lista → `400 Motivo de visita inválido`.
- Si `tiene_vehiculo = true`, valida cupo; sin cupo para no residentes → `409`.
- Un visitante con vehículo solo entra si `cupos_no_residentes > 0`.
- Placa se guarda normalizada (mayúsculas, sin espacios).
- `salida` setea `fecha_salida`; si ya salió o no existe → `404`.
- `salida` también setea `fecha_salida_vehiculo` si el vehículo seguía dentro.
- El vehículo de un visitante puede salir antes que la visita mediante `POST /api/parqueadero/salida`; eso solo libera el cupo del vehículo.
- Parqueadero: `total`, `ocupados`, `disponibles`, `reservados`, `cupos_no_residentes` (nunca negativos).
- Historial y listas activas ordenan por `fecha_entrada DESC`.
- `lista-gestion`: solo `fecha_salida IS NULL`.
- `activos` devuelve `id`, `nombre_visitante`, `identificacion`, `fecha_entrada`, `placa_vehiculo`.
- `historial` y `lista-gestion` incluyen `motivo`.
- En la UI el tipo se muestra como: `personal` → Visita personal, `trabajador` → Trabajador, `domicilio` → Domicilio, `mantenimiento` → Mantenimiento.

## Criterios de aceptación
- Entrada/salida y cupos se comportan igual tras el refactor.
- Se puede registrar una entrada con motivo personal, trabajador, domicilio o mantenimiento.
- La tabla de visitantes activos y el historial muestran el tipo de visita.
- No se puede registrar salida dos veces.
- El historial mantiene todos los registros.
