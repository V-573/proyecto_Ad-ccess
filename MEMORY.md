# MEMORY.md — Estado actual

> Reescribir en cada actualización. No acumular historial. Máximo ~1 página.

## Rama y estado
- Rama activa: `main`; refactor frontend fusionado.
- Backend por capas (`routes -> controllers -> services -> repositories`) con `AppError`, `errorMiddleware`, `withTransaction`.
- Frontend: API centralizada, hooks/componentes por pantalla, utilidades compartidas, feedback/errores unificados. `lint` y `build` en verde.
- Parqueadero: cupos globales carros/motos, rotación manual, `ocupa_cupo`, historial unificado, minuta por observación externa.
- Visitantes: motivos + Administración, lista unificada con vehículos de parqueadero, salida sincronizada.
- Límite de propietarios activos = `num_casas`; `casa_apto` único entre activos.
- Distribución limpia: `db_distribucion/esquema.sql` (sin datos), migraciones con orden numérico y `seed.js` para el admin inicial (`ADMIN_*`).
- Docker: la BD aplica esquema + migraciones al inicializar volumen; `seed` corre una vez; healthcheck TCP para no arrancar antes de terminar el init.
- `.dockerignore` excluye `.env`, `node_modules`, `dist` y `uploads`; las fotos ya no están versionadas.

## Verificado
- Instalación limpia probada de punta a punta: esquema + 6 migraciones + seed + login + configuración inicial + estado de parqueadero.
- Backend: `node --check` en verde. Frontend: `npm run lint` y `npm run build` en verde.

## Pendientes
1. Definir comportamiento 401 (mensaje vs limpiar sesión + redirigir); si cambia, actualizar spec primero.
2. Probar en navegador flujos refactorizados (visitantes, registro/edición usuario, parqueadero).
3. Backend: estandarizar errores en controllers al `errorMiddleware`; validación de entrada en borde.
4. Reemplazar “Conserje/Conserjería” por “Seguridad” en UI (mantener compatibilidad backend).
5. Rotación automática de parqueadero por casa/grupos: pendiente de confirmar reglas.
6. Opcional: tests (`node:test` + supertest); migrar datos `conserje`→`seguridad`.
