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
| DELETE | `/usuario/:id` | admin | Desactiva usuario (baja lógica) |

## Reglas de negocio
- Login responde `{ token, usuario: { id, nombre, rol }, requiereConfiguracion }`.
- El password se guarda hasheado con bcrypt.
- `casa_apto` solo aplica a propietario y no puede repetirse entre usuarios activos (se valida al crear y al actualizar).
- `casa_apto` es un identificador libre (no se restringe a un rango numérico), pero debe ser único entre propietarios activos.
- La cantidad máxima de propietarios activos es `unidades_residenciales.num_casas`; al alcanzarla no se puede registrar un propietario nuevo.
- Solo el propietario tiene familiares y vehículos.
- La relación de cada familiar debe pertenecer a la lista permitida.
- `configuracion-inicial` solo tiene sentido si aún no existe una unidad residencial.
- `configuracion-inicial` recibe `parqueaderos_carros` (obligatorio) y `parqueaderos_motos` (opcional, vacío = 0).
- `parqueaderos_totales` se guarda como la suma de carros y motos; debe haber al menos un cupo.
- Cada vehículo guarda `tipo` como `carro` o `moto`; valores libres se normalizan (contiene “moto” → moto, resto → carro).
- El detalle de usuario incluye `familiares` y `vehiculos` (vacíos si no es propietario).
- Cada vehículo incluye `parqueadero_activo`, `dias_parqueadero`, `habilitado_hoy` y `estado_parqueadero`.
- `estado_parqueadero`: `habilitado`, `siempre`, `fuera_turno` o `desactivado`.
- Las placas se guardan normalizadas y no pueden repetirse entre usuarios.

## Baja lógica
- `DELETE /usuario/:id` no borra la fila: marca `activo = false` y `fecha_baja`.
- El historial de visitas, minuta y unidad se conserva.
- Los usuarios inactivos no aparecen en `GET /usuarios`, ni en la búsqueda de propietarios.
- La casa de un usuario inactivo puede reutilizarse en uno nuevo.
- Un usuario inactivo no puede iniciar sesión.
- No se puede desactivar al administrador inicial (el que creó la unidad).
- Siempre debe quedar al menos un administrador activo.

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
| Límite de casas alcanzado | 409 | `Ya se alcanzó el número máximo de casas configuradas (<num_casas>).` |
| Placa duplicada | 409 | `La placa ya está registrada` |
| Placa vacía | 400 | `La placa del vehículo es obligatoria` |
| Parqueaderos inválidos | 400 | `Los parqueaderos de carros deben ser un número entero mayor o igual a 0.` |
| Relación familiar inválida | 400 | `Selecciona una relación válida para cada familiar` |
| Usuario inexistente o ya inactivo | 404 | `Usuario no encontrado` |
| Login de usuario inactivo | 403 | `Usuario desactivado` |
| Intentar desactivar al administrador inicial | 409 | `No se puede desactivar al administrador inicial.` |
| Intentar desactivar al último admin activo | 409 | `Debe quedar al menos un administrador activo.` |
| Falla inesperada | 500 | Mensaje genérico de la operación |

## Relaciones familiares permitidas
`Hijo(a)`, `Padre`, `Madre`, `Hermano(a)`, `Esposo(a)`, `Sobrino(a)`,
`Abuelo(a)`, `Nieto(a)`, `Tío(a)`, `Cuñado(a)`, `Amigo(a)`, `Otro`.

## Criterios de aceptación
- El contrato de respuesta se conserva salvo los permisos, la baja lógica y el `404` de desactivación.
- El admin puede crear y editar usuarios con familia y vehículos.
- No se puede registrar un propietario activo cuando ya se alcanzó `num_casas`.
- Editar un propietario existente no se bloquea por el límite; desactivar uno libera cupo.
- Un no propietario no persiste familia ni vehículos.
- Un usuario no admin no puede listar, editar ni desactivar usuarios.
- Un usuario autenticado solo puede consultar su propio detalle.
- Al desactivar un usuario con visitas o minuta, el historial sigue visible.
- El administrador inicial y el último admin activo no pueden desactivarse.
- El propietario ve en su perfil sus vehículos y el estado de parqueadero.
- Un vehículo desactivado o fuera de turno no puede ingresar al parqueadero.
