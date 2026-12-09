# Spec: Autenticación y Usuarios

## Objetivo
Login, configuración inicial y CRUD de usuarios con roles.

## Roles
`admin`, `propietario`, `conserje` (compatibilidad futura con `seguridad`).

## Endpoints — base `/api/auth`
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| POST | `/login` | público | Login por email/password |
| POST | `/configuracion-inicial` | admin | Crea la unidad y completa los datos del admin |
| GET | `/usuarios` | admin | Lista usuarios |
| POST | `/registro-admin` | admin | Crea usuario (multipart) |
| GET | `/usuario/:id` | admin o el propio usuario | Detalle + familia/vehículos si es propietario |
| PUT | `/usuario/:id` | admin | Actualiza usuario (multipart) |
| DELETE | `/usuario/:id` | admin | Elimina usuario |

## Reglas de negocio
- Login responde `{ token, usuario: { id, nombre, rol }, requiereConfiguracion }`.
- El password se guarda hasheado con bcrypt.
- `casa_apto` solo aplica a propietario y no puede repetirse (se valida al crear y al actualizar).
- Solo el propietario tiene familiares y vehículos.
- La relación de cada familiar debe pertenecer a la lista permitida.
- `configuracion-inicial` solo tiene sentido si aún no existe una unidad residencial.
- El detalle de usuario incluye `familiares` y `vehiculos` (vacíos si no es propietario).

## Permisos
- `GET /usuario/:id`: admin puede ver cualquier usuario; un usuario autenticado solo puede verse a sí mismo.
- `PUT /usuario/:id` y `DELETE /usuario/:id`: solo admin.
- `GET /usuarios`: solo admin.
- Sin token → `401`. Rol sin permiso → `403`.

## Errores
| Caso | Status | Mensaje |
|---|---|---|
| Correo inexistente en login | 400 | `El correo no existe` |
| Password incorrecto | 400 | `Contraseña incorrecta` |
| Casa/apartamento duplicado | 400 | `La casa o apartamento ya está registrada` |
| Relación familiar inválida | 400 | `Selecciona una relación válida para cada familiar` |
| Usuario inexistente (detalle o eliminación) | 404 | `Usuario no encontrado` |
| Falla inesperada | 500 | Mensaje genérico de la operación |

## Relaciones familiares permitidas
`Hijo(a)`, `Padre`, `Madre`, `Hermano(a)`, `Esposo(a)`, `Sobrino(a)`,
`Abuelo(a)`, `Nieto(a)`, `Tío(a)`, `Cuñado(a)`, `Amigo(a)`, `Otro`.

## Criterios de aceptación
- El contrato de respuesta se conserva salvo los permisos y el `404` de eliminación.
- El admin puede crear y editar usuarios con familia y vehículos.
- Un no propietario no persiste familia ni vehículos.
- Un usuario no admin no puede listar, editar ni eliminar usuarios.
- Un usuario autenticado solo puede consultar su propio detalle.
