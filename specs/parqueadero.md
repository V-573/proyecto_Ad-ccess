# Spec: Parqueadero

## Objetivo
Registrar entradas y salidas de vehículos por placa, controlar cupos y administrar la rotación de parqueadero.

## Endpoints — base `/api/parqueadero`
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/estado` | admin, conserje | Totales, ocupados, reservados y cupos |
| GET | `/vehiculos?q=` | admin, conserje | Vehículos registrados con estado y turno |
| GET | `/movimientos?estado=activos\|historial&limite=` | admin, conserje | Movimientos activos o historial |
| POST | `/entrada` | admin, conserje | Entrada por placa |
| POST | `/salida` | admin, conserje | Salida por placa |
| PATCH | `/capacidad` | admin | Edita cupos de carros y motos |
| PATCH | `/vehiculos/:id` | admin | Activa/desactiva y asigna días |

## Reglas de negocio

### Cupos
- La unidad configura `parqueaderos_carros` y `parqueaderos_motos` (opcional, vacío = 0).
- `parqueaderos_totales` = suma de carros y motos.
- Los cupos se calculan por tipo (`carro` y `moto`); los totales generales son la suma.
- `activos_hoy` = vehículos de propietarios activos habilitados para el día.
- `reservados` = máximo entre `activos_hoy` y los propietarios que están dentro.
- `ocupados` = propietarios dentro + externos dentro + visitantes con vehículo dentro.
- `disponibles` = `max(0, total - ocupados)`.
- `cupos_no_residentes` = `max(0, total - reservados - externos_dentro - visitantes_dentro)`.
- `sobrecupo` = hay más vehículos activos que cupos configurados de ese tipo.
- Si un tipo tiene 0 cupos, se considera deshabilitado y no se puede registrar ese tipo.

### Tipo de vehículo
- `vehiculos.tipo` solo admite `carro` o `moto`; cualquier otro valor se normaliza a `carro`.
- Los movimientos guardan `tipo_vehiculo`; los visitantes usan `registros_acceso.tipo_vehiculo`.
- Vehículos externos y visitantes con vehículo deben indicar `tipo_vehiculo`.

### Entrada
- La placa se normaliza a mayúsculas y sin espacios.
- Si la placa pertenece a un vehículo registrado:
  - Debe ser de un propietario activo.
  - Debe estar habilitado para el día.
  - Debe haber cupo físico del tipo del vehículo (`ocupados_tipo < total_tipo`).
  - Se registra como `propietario` con el tipo del vehículo.
- Si la placa no está registrada:
  - Requiere `usuario_id` de un propietario activo y `tipo_vehiculo`.
  - Se registra como `externo` con la casa del propietario.
  - Solo se permite si `cupos_no_residentes` del tipo es mayor a 0.
- Una placa no puede tener dos movimientos activos, ni siquiera entre propietarios, externos y visitantes.

### Usuarios eliminados
- Los vehículos de propietarios inactivos no aparecen en la lista de vehículos ni reservan cupo.
- Un movimiento activo de un propietario desactivado sigue visible para poder registrar su salida.
- El vehículo de un propietario inactivo no puede entrar.

### Salida
- Cierra el movimiento activo por placa.
- Si la placa es de un visitante, cierra solo `fecha_salida_vehiculo`; la visita continúa activa.
- Si no hay vehículo activo → `404`.

### Rotación
- `vehiculos.parqueadero_activo` es el interruptor general; solo el admin lo cambia.
- `vehiculo_dias_parqueadero` guarda los días ISO (1 = lunes, 7 = domingo).
- Sin días asignados = habilitado todos los días.
- Un vehículo desactivado no puede entrar y libera su cupo reservado.
- El conserje solo consulta; no puede modificar el estado ni los días.

### Visitantes
- El formulario de visitantes mantiene su flujo.
- Si el visitante trae vehículo, debe indicar carro o moto.
- Solo se permite cuando `cupos_no_residentes` del tipo elegido es mayor a 0.
- El backend valida el cupo aunque la UI lo haya mostrado como disponible.

### Capacidad
- Solo el admin puede editar `parqueaderos_carros` y `parqueaderos_motos` desde `PATCH /capacidad`.
- No se puede dejar una capacidad menor a los vehículos de ese tipo que están dentro.
- Debe existir al menos un cupo entre carros y motos.
- Al guardar se recalcula `parqueaderos_totales`.

## Errores
| Caso | Status | Mensaje |
|---|---|---|
| Placa vacía | 400 | `La placa es obligatoria.` |
| Placa mayor a 20 caracteres | 400 | `La placa no puede superar 20 caracteres.` |
| Parqueadero sin cupos configurados | 400 | `El parqueadero no tiene cupos configurados.` |
| Tipo de vehículo sin configurar | 400 | `No hay parqueaderos configurados para carros.` / `... para motos.` |
| Vehículo externo o visitante sin tipo | 400 | `Debe indicar si el vehículo es carro o moto.` |
| Vehículo externo sin propietario | 400 | `Debe indicar el propietario relacionado con el vehículo.` |
| Propietario inexistente o inactivo | 400 | `El propietario relacionado no existe o está desactivado.` |
| Propietario del vehículo inactivo | 403 | `El propietario del vehículo está desactivado.` |
| Vehículo desactivado o fuera de turno | 403 | `Vehículo desactivado por administración.` / `El vehículo no está habilitado para parqueadero hoy.` |
| Placa ya está dentro | 409 | `El vehículo ya está registrado dentro.` |
| Sin cupo físico del tipo | 409 | `No hay cupos disponibles para carros en el parqueadero.` |
| Sin cupo para no residentes | 409 | `No hay cupos disponibles para carros no residentes.` |
| Vehículo activo inexistente | 404 | `No hay un vehículo activo con esa placa.` |
| Días inválidos | 400 | `Los días deben ser números entre 1 y 7.` |
| Capacidad inválida | 400 | `Los cupos de carros deben ser un número entero mayor o igual a 0.` |
| Capacidad menor a la ocupación | 400 | `No puedes dejar menos cupos de carros que los carros que están dentro (N).` |
| Unidad no configurada | 404 | `La unidad residencial no está configurada.` |

## Criterios de aceptación
- Un propietario habilitado puede entrar sin consumir cupos de no residentes.
- Un vehículo externo o visitante solo entra si hay cupo no residente de su tipo.
- La capacidad se administra por separado para carros y motos.
- Los vehículos de usuarios eliminados no aparecen ni reservan cupo.
- Desactivar un vehículo libera su cupo reservado.
- El conserje no puede cambiar la rotación ni la capacidad.
- La salida del vehículo de un visitante no cierra la visita.
- El historial conserva movimientos de propietarios, externos y visitantes.
- El perfil del propietario muestra sus vehículos y el estado de parqueadero.
- La pantalla de Visitantes muestra los cupos no residentes reales por tipo.
