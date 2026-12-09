# MEMORY.md — Estado actual

> Reescribir en cada actualización. No acumular historial. Máximo ~1 página.

## Rama y estado
- Rama actual: `refactor/backend-capas` (creada desde `main`).
- `main` contiene los cambios de UI ya commiteados.
- Fase 0 completada: `AppError`, `errorMiddleware`, `withTransaction` y `permitirRoles` centralizado.
- Verificado: servidor arranca y conecta a PostgreSQL; sintaxis backend OK.

## Funcionalidades actuales
- Auth: login JWT y configuración inicial.
- Usuarios: CRUD admin; propietario con casa, familia y vehículos.
- Perfil de propietario con “Mi Grupo Familiar”.
- Visitantes: entrada/salida, historial, parqueadero y búsqueda de propietario.
- Minuta: consulta y registro para admin/conserje.
- Paginación cliente de 10 en Minuta, Visitantes (conserje/admin) e Historial.
- Layout responsive con sidebar fija y contenido centrado (máx. 1440px).

## Pendientes
1. Fase 1: refactor de `minuta` (repository + service + controller sin SQL).
2. Fase 2: refactor de `acceso` (repositorios, handlers inline y SQL del controller).
3. Fase 3: refactor de `usuarios/auth` (repositorios, transacciones y permisos).
4. Aplicar `AppError` en los controllers durante las fases 1–3.
5. Reemplazar “Conserje/Conserjería” por “Seguridad” en la UI.
6. Limpiar warnings `react-hooks/set-state-in-effect` (no bloquean build).
7. Opcional: migrar datos `conserje` → `seguridad` (requiere aprobación).

## Acuerdos vigentes
- No modificar esquema ni datos de BD sin aprobación.
- Datos de prueba desechables, pero no borrar la BD sin confirmar.
- No usar Tailwind; estilos en CSS propio.
- Mantener `conserje` funcionando hasta migración de datos.
- Paginación en cliente (10/página) mientras los endpoints devuelvan todo.
- `specs` = comportamiento; git = historial; `MEMORY` = estado; `DECISIONS` = por qué.
- Interfaz y mensajes en español.
