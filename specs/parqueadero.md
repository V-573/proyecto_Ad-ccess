# Spec: Parqueadero

## Objetivo
Registrar entradas y salidas de vehículos por placa, controlar cupos con una cantidad total y administrar la rotación de parqueadero.

## Endpoints — base `/api/parqueadero`
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/estado` | admin, conserje | Total, ocupados, reservados y cupos |
| GET | `/vehiculos?q=` | admin, conserje | Vehículos registrados con estado y turno |
| GET | `/movimientos?estado=activos\|historial&limite=` | admin, conserje | Movimientos activos o historial |
| POST | `/entrada` | admin, conserje | Entrada por placa |
| POST | `/salida` | admin, conserje | Salida por placa |
| PATCH | `/capacidad` | admin | Edita cupos de carros y motos |
| PATCH | `/vehiculos/:id` | admin | Activa/desactiva y asigna días |

## Reglas de negocio

### Cupos (modelo global)
- La unidad configura `parqueaderos_carros` y `parqueaderos_motos` (opcional, vacío = 0).
- `parqueaderos_totales` = suma de carros y motos; la disponibilidad es una sola cifra global.
- `activos_hoy` = vehículos de propietarios activos habilitados para el día que ocupan cupo.
- `reservados` = máximo entre `activos_hoy` y los propietarios que están dentro ocupando cupo.
- `ocupados` = propietarios + externos + visitantes dentro que ocupan cupo (vehículos físicamente dentro).
- `disponibles` = `max(0, total - reservados - externos_dentro - visitantes_dentro)`.
- `cupos_no_residentes` conserva el mismo valor de `disponibles` por compatibilidad del contrato.
- `comprometidos` = `total - disponibles`; `porcentaje_comprometido` = `round(comprometidos / total * 100)`.
- `sobrecupo` = hay más vehículos activos que cupos totales.
- `tipos` solo es informativo: `carro` y `moto` con `total`, `dentro`, `ocupados` y `sin_cupo`.

### Tipo de vehículo y `ocupa_cupo`
- `vehiculos.tipo` solo admite `carro` o `moto`; cualquier otro valor se normaliza a `carro`.
- Los movimientos guardan `tipo_vehiculo` y `ocupa_cupo`; los visitantes usan `registros_acceso.tipo_vehiculo` y `ocupa_cupo`.
- Vehículos externos y visitantes con vehículo deben indicar `tipo_vehiculo`.
- **Carro**: siempre `ocupa_cupo = true`.
- **Moto**: `ocupa_cupo = true` solo si la unidad tiene `parqueaderos_motos > 0`; si no, se registra el ingreso sin ocupar cupo (parquea en el asignado del propietario).
- La regla aplica igual a propietarios, externos y visitantes.
- `ocupa_cupo` se guarda al entrar: cambiar la configuración después no altera movimientos ya registrados.

### Entrada
- La placa se normaliza a mayúsculas y sin espacios.
- Si la placa pertenece a un vehículo registrado:
  - Debe ser de un propietario activo.
  - Debe estar habilitado para el día.
  - Si ocupa cupo, debe haber cupo físico (`ocupados < total`).
  - Se registra como `propietario` con el tipo del vehículo.
- Si la placa no está registrada:
  - Requiere `usuario_id` de un propietario activo y `tipo_vehiculo`.
  - Se registra como `externo` con la casa del propietario.
  - Si ocupa cupo, solo se permite si `cupos_no_residentes > 0`.
  - Una moto sin parqueadero de motos entra siempre, como registro sin cupo.
- Una placa no puede tener dos movimientos activos, ni siquiera entre propietarios, externos y visitantes.

### Novedad en minuta por vehículo externo
- Al registrar un vehículo externo con `observaciones` no vacías se crea una novedad en la minuta.
- Descripción: placa, tipo, propietario, casa y la observación.
- Categoría `Parqueadero`, importancia `NORMAL`, registrada por quien hizo la entrada.
- Ambas operaciones van en la misma transacción: si falla una, no se guarda ninguna.
- Sin observación no se crea novedad.

### Usuarios eliminados
- Los vehículos de propietarios inactivos no aparecen en la lista de vehículos ni reservan cupo.
- Un movimiento activo de un propietario desactivado sigue visible para poder registrar su salida.
- El vehículo de un propietario inactivo no puede entrar.

### Salida
- Cierra el movimiento activo por placa.
- Si la placa es de un visitante, cierra `fecha_salida_vehiculo` y también `fecha_salida` de la visita,
  para que desaparezca de Visitantes y del historial activo.
- Si no hay vehículo activo → `404`.

### Rotación
- `vehiculos.parqueadero_activo` es el interruptor general; solo el admin lo cambia.
- `vehiculo_dias_parqueadero` guarda los días ISO (1 = lunes, 7 = domingo).
- Sin días asignados = habilitado todos los días.
- Un vehículo desactivado no puede entrar y libera su cupo reservado.
- El conserje solo consulta; no puede modificar el estado ni los días.

### Visitantes
- El formulario de visitantes mantiene su flujo y siempre ofrece Carro/Moto.
- Un visitante en carro ocupa cupo y exige `cupos_no_residentes > 0`.
- Un visitante en moto ocupa cupo si hay parqueadero de motos; si no, entra como registro sin cupo.
- El backend valida el cupo aunque la UI lo haya mostrado como disponible.

### Capacidad
- Solo el admin puede editar `parqueaderos_carros` y `parqueaderos_motos` desde `PATCH /capacidad`.
- No se puede dejar una capacidad menor a los vehículos de ese tipo que están dentro ocupando cupo.
- Debe existir al menos un cupo entre carros y motos.
- Al guardar se recalcula `parqueaderos_totales`.

## Errores
| Caso | Status | Mensaje |
|---|---|---|
| Placa vacía | 400 | `La placa es obligatoria.` |
| Placa mayor a 20 caracteres | 400 | `La placa no puede superar 20 caracteres.` |
| Parqueadero sin cupos configurados | 400 | `El parqueadero no tiene cupos configurados.` |
| Vehículo externo o visitante sin tipo | 400 | `Debe indicar si el vehículo es carro o moto.` |
| Vehículo externo sin propietario | 400 | `Debe indicar el propietario relacionado con el vehículo.` |
| Propietario inexistente o inactivo | 400 | `El propietario relacionado no existe o está desactivado.` |
| Propietario del vehículo inactivo | 403 | `El propietario del vehículo está desactivado.` |
| Vehículo desactivado o fuera de turno | 403 | `Vehículo desactivado por administración.` / `El vehículo no está habilitado para parqueadero hoy.` |
| Placa ya está dentro | 409 | `El vehículo ya está registrado dentro.` |
| Sin cupo físico | 409 | `No se puede registrar el ingreso porque no hay cupo disponible para parqueadero vehicular.` |
| Sin cupo para no residentes | 409 | `No se puede registrar el ingreso porque no hay cupo disponible para parqueadero vehicular.` |
| Vehículo activo inexistente | 404 | `No hay un vehículo activo con esa placa.` |
| Días inválidos | 400 | `Los días deben ser números entre 1 y 7.` |
| Capacidad inválida | 400 | `Los cupos de carros deben ser un número entero mayor o igual a 0.` |
| Capacidad menor a la ocupación | 400 | `No puedes dejar menos cupos de carros que los carros que están dentro (N).` |
| Unidad no configurada | 404 | `La unidad residencial no está configurada.` |

## Criterios de aceptación
- La disponibilidad se calcula con el total global: total − reservados − externos − visitantes.
- Un propietario habilitado puede entrar sin consumir cupos de no residentes.
- Un carro externo o de visitante solo entra si hay cupo no residente.
- Una moto sin parqueadero de motos configurado entra siempre como registro sin ocupar cupo.
- Una moto con parqueadero de motos configurado ocupa cupo.
- La capacidad de carros/motos se configura al crear la unidad y el admin puede editarla.
- Los vehículos de usuarios eliminados no aparecen ni reservan cupo.
- Desactivar un vehículo libera su cupo reservado.
- El conserje no puede cambiar la rotación ni la capacidad.
- La salida desde Parqueadero de un vehículo de visitante también cierra la visita.
- El historial conserva movimientos de propietarios, externos y visitantes.
- El perfil del propietario muestra sus vehículos y el estado de parqueadero.
- La pantalla de Visitantes muestra los cupos no residentes reales con el total global.
- El porcentaje mostrado representa los cupos comprometidos y concuerda con Disponibles.
- La pantalla de Parqueadero no muestra “Motos sin cupo” ni una tarjeta duplicada de cupos no residentes.
- Al no haber cupo se muestra el mensaje de parqueadero vehicular antes de enviar el formulario.
- Un vehículo externo con observación deja novedad visible en la minuta.
