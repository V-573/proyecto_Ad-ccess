# Spec: Minuta

## Endpoints — base `/api/minuta`
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/` | admin, conserje | Lista registros |
| POST | `/` | admin, conserje | Crea registro |

## Reglas de negocio
- `GET` devuelve `id`, `descripcion`, `fecha`, `categoria`,
  `importancia` y el nombre del usuario que registra.
- Orden: `fecha DESC`.
- `POST` requiere `descripcion`; si falta → `400`.
- `categoria` por defecto `General`; `importancia` por defecto `NORMAL`.
- El usuario que registra se toma del token (`req.usuario.id`).
- Un vehículo externo con observación en parqueadero crea automáticamente una novedad
  con categoría `Parqueadero` (ver `specs/parqueadero.md`).

## Criterios de aceptación
- El refactor mantiene el mismo contrato de respuesta.
- Un admin o conserje puede listar y registrar.
- Los registros se muestran del más reciente al más antiguo.
- Las novedades automáticas de parqueadero se consultan igual que las manuales.
