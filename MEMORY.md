# MEMORY.md — Estado actual

> Reescribir en cada actualización. No acumular historial. Máximo ~1 página.

## Rama y estado
- Rama activa: `refactor/frontend-escalabilidad` (base `feat/parqueadero-mejoras`).
- Backend por capas (`routes -> controllers -> services -> repositories`) con `AppError`, `errorMiddleware`, `withTransaction`.
- Parqueadero implementado (cupos globales carros/motos, rotación, `ocupa_cupo`, historial unificado, minuta por observación externa).
- Visitantes: motivos + Administración, lista unificada con vehículos de parqueadero, salida sincronizada.
- Perfil admin muestra datos del conjunto (nombre, casas, carros/motos propietarios).
- Límite de propietarios activos = `num_casas`. `casa_apto` libre pero único entre activos.
- Etapa 1 frontend: API centralizada (`src/api/axios.js` + módulos `acceso/usuarios/parqueadero/minutaApi`).
- Etapa 2A: `PantallaVisitantes` separada en `useVisitantes` + componentes.
- Etapa 2B: `RegistarUsuario` separada en `useRegistroUsuario` + `RegistroUsuarioForm`.
- Etapa 2C: `Parqueadero.jsx` separada en `useParqueadero` + componentes.
- Etapa 4: utilidades `utils/fecha.js` y `utils/placa.js`.
- Etapa 3: `utils/apiError.js` + `utils/feedback.js`; feedback/errores centralizados. Sin redirect global 401.
- Etapa 5: sin `window.location.reload()` al crear usuario (navega a `/usuarios`); lint/build en verde.
- Extra de legibilidad: `VisitantesForm` dividido por secciones (datos/foto/destino/vehículo) y `RegistroUsuarioForm` por secciones (rol/datos/foto/familia/vehículos/seguridad). `RELACIONES_FAMILIARES`/normalización movidas a `utils/usuario.js`.
- BD local: datos de prueba reiniciados antes; seed admin (`proyectos@jhongaviria.com` / `Adm1n@`), requiere configuración inicial.

## Pendientes
1. Definir comportamiento 401 (mensaje vs limpiar sesión + redirigir); si cambia, actualizar spec primero.
2. Probar en navegador flujos refactorizados (visitantes, registro/edición usuario, parqueadero).
3. Backend: estandarizar errores en controllers al `errorMiddleware`; validación de entrada en borde.
4. Reemplazar “Conserje/Conserjería” por “Seguridad” en UI (mantener compatibilidad backend).
5. Opcional: tests (`node:test` + supertest) desde `specs/`; migrar datos `conserje`→`seguridad`.
