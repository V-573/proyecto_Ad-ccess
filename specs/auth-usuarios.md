# Spec: Autenticación y Usuarios

## Objetivo
Login, configuración inicial y CRUD de usuarios con roles.

## Roles
`admin`, `propietario`, `conserje` (compatibilidad futura con `seguridad`).

## Endpoints — base `/api/auth`
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| POST | `/login` | público | Login por email/password |
| GET | `/usuarios` | admin | Lista usuarios |
| POST | `/configuracion-inicial` | admin | Crea unidad y completa admin |
| POST | `/registro-admin` | admin | Crea usuario (multipart) |
| GET | `/usuario/:id` | autenticado | Detalle + familia/vehículos si propietario |
| PUT | `/usuario/:id` | autenticado | Actualiza usuario (multipart) |
| DELETE | `/usuario/:id` | autenticado | Elimina usuario |

## Reglas de negocio
- Login responde `{ token, usuario: { id, nombre, rol }, requiereConfiguracion }`.
- Password se guarda hasheado con bcrypt.
- `casa_apto` solo aplica a propietario y no puede repetirse.
- Solo propietario tiene familiares y vehículos.
- Relación de familiar debe estar en la lista permitida.
- `casa_apto` duplicada → `400 CASA_DUPLICADA`.
- Relación inválida → `400 RELACION_INVALIDA`.
- Configuración inicial solo si no existe unidad residencial.

## Relaciones familiares permitidas
`Hijo(a)`, `Padre`, `Madre`, `Hermano(a)`, `Esposo(a)`, `Sobrino(a)`,
`Abuelo(a)`, `Nieto(a)`, `Tío(a)`, `Cuñado(a)`, `Amigo(a)`, `Otro`.

## Criterios de aceptación
- El refactor conserva status codes y mensajes actuales.
- Propietario se crea/edita con familia y vehículos.
- No propietario no persiste familia/vehículos.
