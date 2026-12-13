# AGENTS.md — Ad-ccess

> Reglas estables del proyecto. Mantener corto. No usar como historial.

## Contexto
Aplicación de administración de conjuntos residenciales.
Roles actuales: `admin`, `propietario`, `conserje`.

## Stack
- Frontend: React 19 + Vite 7, react-router-dom 7, axios, lucide-react, CSS plano.
- Backend: Node.js (ESM) + Express 5, PostgreSQL + `pg`, JWT, bcryptjs, multer.
- Infra: ejecución local y Docker Compose.

## Comandos
```bash
# Backend local (puerto 4000)
cd backend && npm run dev

# Frontend local (Vite)
cd Frontend/ad_ccess && npm run dev

# Verificación
cd Frontend/ad_ccess && npm run build
cd backend && node --check src/services/*.js src/controllers/*.js

# Docker (el frontend sirve dist construido)
docker compose build frontend && docker compose up -d frontend
```

## Estructura objetivo del backend
`routes -> controllers -> services -> repositories`
- routes: endpoints y middlewares.
- controllers: req/res y códigos HTTP. Sin SQL.
- services: reglas de negocio, validaciones y transacciones. Sin HTTP.
- repositories: solo SQL parametrizado. Sin req/res.
- config: pool DB, multer, entorno.
- middlewares: auth, roles, errores.
- utils: helpers puros.

## Documentación
- `specs/`: comportamiento observable; actualizar solo si cambia API, regla o error.
- `MEMORY.md`: estado y pendientes; reescribir al cerrar cada fase, sin acumular.
- `DECISIONS.md`: solo decisiones nuevas o cambiadas.
- `AGENTS.md`: reglas estables; no usar como historial.

## Reglas de trabajo
1. No modificar esquema ni datos de la BD sin aprobación explícita.
2. No tocar archivos fuera del alcance ni revertir trabajo ajeno.
3. SQL parametrizado y solo en repositories (a partir del refactor).
4. Compatibilidad de rol: aceptar `conserje` y `seguridad` hasta migración de datos.
5. Interfaz en español. Sin Tailwind. Desktop 100%, contenido máx. 1440px.
6. Todo cambio de comportamiento debe reflejarse en `specs/`.
7. `MEMORY.md` se reescribe en cada actualización; no acumular historial.
8. Verificar con `npm run build` y `node --check` antes de cerrar.
9. No exponer secretos ni credenciales en código o documentación.
10. Ante ambigüedad, proponer plan y confirmar antes de cambios amplios.
