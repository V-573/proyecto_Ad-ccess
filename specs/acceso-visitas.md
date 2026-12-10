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
- Destino: un propietario activo o **Administración** de la unidad residencial.
- Administración se envía con `destino_administracion = true` y se guarda con `usuario_visitado_id = NULL`.
- También se acepta `motivo = 'administracion'` para dirigir la visita a la unidad residencial.
- Sin destino, destino inexistente o propietario inactivo → `400`.
- Motivos permitidos: `personal`, `trabajador`, `domicilio`, `mantenimiento`, `administracion`.
- El formulario de entrada ofrece los cinco motivos.
- Un motivo fuera de la lista → `400 Motivo de visita inválido`.
- Si `tiene_vehiculo = true`, debe indicar `tipo_vehiculo` (`carro` o `moto`); la opción siempre está disponible.
- Carro: ocupa cupo y exige `cupos_no_residentes > 0`; sin cupo → `409`.
- Moto con parqueadero de motos configurado: ocupa cupo y exige `cupos_no_residentes > 0`.
- Moto sin parqueadero de motos: se registra con `ocupa_cupo = false`, sin ocupar cupo ni exigir disponibilidad.
- Placa se guarda normalizada (mayúsculas, sin espacios).
- `salida` setea `fecha_salida`; si ya salió o no existe → `404`.
- `salida` también setea `fecha_salida_vehiculo` si el vehículo seguía dentro.
- `POST /api/parqueadero/salida` para el vehículo de un visitante cierra el vehículo y también la visita:
  setea `fecha_salida_vehiculo` y `fecha_salida` si faltaban, liberando el cupo y sacándola de las listas activas.
- Parqueadero: `total`, `ocupados`, `disponibles`, `reservados`, `cupos_no_residentes` (nunca negativos) calculados con el total global, y `tipos.carro` / `tipos.moto` informativos.
- Historial y listas activas ordenan por `fecha_entrada DESC`.
- `historial` une visitas y movimientos de parqueadero (propietarios y externos) con el campo `fuente`
  (`registro_acceso` o `movimiento_parqueadero`) y `origen` (`visitante`, `propietario` o `externo`).
- Las visitas a Administración se muestran como “Administración”, sin apartamento.
- `lista-gestion` incluye visitas activas (`fecha_salida IS NULL`) y movimientos de parqueadero activos
  (`movimientos_parqueadero.fecha_salida IS NULL`), con `fuente`, `origen`, placa, tipo y casa.
- El botón Salida de la lista cierra la visita o el movimiento de parqueadero según `fuente`
  (`PUT /api/acceso/salida/:id` o `POST /api/parqueadero/salida` con la placa).
- Al salir un vehículo desde cualquiera de los dos módulos se libera el cupo y desaparece de ambas listas.
- `activos` devuelve `id`, `nombre_visitante`, `identificacion`, `fecha_entrada`, `placa_vehiculo`.
- `historial` y `lista-gestion` incluyen `motivo`.
- En la UI el tipo se muestra como: `personal` → Visita personal, `trabajador` → Trabajador, `domicilio` → Domicilio, `mantenimiento` → Mantenimiento, `administracion` → Administración.
- El formulario de nuevo registro reserva espacio para foto del visitante y lectura de cédula por QR (próximamente, sin captura ni escaneo).

## Criterios de aceptación
- Entrada/salida y cupos se comportan igual tras el refactor.
- Se puede registrar una entrada con motivo personal, trabajador, domicilio, mantenimiento o administración.
- La tabla de visitantes activos y el historial muestran el tipo de visita.
- Los visitantes con vehículo indican carro o moto; solo consumen cupo si corresponde.
- No se puede registrar salida dos veces.
- El historial mantiene todos los registros, incluidos propietarios y externos de parqueadero.
- Se puede registrar una visita dirigida a Administración sin propietario.
- Las entradas y salidas desde Parqueadero aparecen en el historial general.
- Los vehículos registrados desde Parqueadero aparecen en “Visitantes y vehículos dentro”.
- El historial usa una sola etiqueta “Dentro” para registros sin salida.
