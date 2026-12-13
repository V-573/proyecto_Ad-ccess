# Ad-ccess

Aplicación web para la administración de conjuntos residenciales. Permite gestionar usuarios y roles, control de visitantes, parqueadero, minuta de novedades, historial y perfiles.

## Funcionalidades

- **Autenticación** con JWT y configuración inicial de la unidad residencial.
- **Usuarios** con roles `admin`, `conserje` y `propietario`.
- **Baja lógica** de usuarios para conservar el historial.
- **Familiares y vehículos** asociados a propietarios.
- **Registro de visitantes** con motivos, destino a propietario o Administración, y vehículo opcional.
- **Parqueadero** con cupos globales de carros/motos, entradas, salidas, reservas y rotación por días.
- **Minuta** de novedades manuales y automáticas.
- **Historial unificado** de visitas y movimientos de parqueadero.
- **Perfiles** y dashboard según el rol.

## Tecnologías

- **Frontend:** React 19, Vite 7, React Router 7, Axios, Lucide React, CSS propio.
- **Backend:** Node.js 20, Express 5, PostgreSQL, `pg`, JWT, bcryptjs, multer.
- **Base de datos:** PostgreSQL 15, SQL parametrizado, sin ORM.
- **Infraestructura:** Docker Compose, Nginx para el frontend.

## Requisitos

### Con Docker

- Docker
- Docker Compose

### Sin Docker

- Node.js 20 o superior
- PostgreSQL 15 o superior
- npm

## Instalación con Docker

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd proyecto_Ad-ccess
```

### 2. Crear los archivos de entorno

Copia los ejemplos y ajusta los valores:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

Edita `.env` y `backend/.env` con los mismos datos de PostgreSQL:

```env
PORT=4000
DB_USER=postgres
DB_PASSWORD=una_clave_segura
DB_NAME=ad_ccess
DB_HOST=localhost
DB_PORT=5432
JWT_SECRET=una_clave_larga_y_aleatoria
ADMIN_NOMBRE=Administrador
ADMIN_EMAIL=admin@example.com
ADMIN_IDENTIFICACION=99999999
ADMIN_PASSWORD=una_clave_segura
VITE_API_URL=http://localhost:4000/api
```

> En Docker, el backend recibe `DB_HOST=db` automáticamente desde `docker-compose.yml`.
> Cambia `ADMIN_EMAIL` y `ADMIN_PASSWORD` antes de levantar el proyecto.

### 3. Construir y levantar los servicios

```bash
docker compose up -d --build
```

La primera vez, PostgreSQL:

1. Crea el esquema base.
2. Aplica todas las migraciones de `db_distribucion/migraciones/`.
3. Deja la base vacía, sin datos de prueba.
4. El servicio `seed` crea el administrador inicial si no existe.

### 4. Acceder a la aplicación

- Frontend: `http://localhost`
- Backend: `http://localhost:4000`
- PostgreSQL: `localhost:5432`

Inicia sesión con el `ADMIN_EMAIL` y `ADMIN_PASSWORD` configurados. Si aún no existe una unidad residencial, la aplicación pedirá la configuración inicial.

### 5. Comandos útiles

```bash
# Ver logs
docker compose logs -f

# Ver logs de la base
docker compose logs -f db

# Detener servicios
docker compose down

# Detener y eliminar la base (¡elimina los datos!)
docker compose down -v

# Reconstruir desde cero
docker compose down -v
docker compose build --no-cache
docker compose up -d
```

> Las migraciones automáticas solo se ejecutan cuando el volumen de PostgreSQL está vacío.
> Si ya existe un volumen y hay migraciones nuevas, ejecútalas manualmente:

```bash
set -a
. ./.env
set +a

for archivo in db_distribucion/migraciones/*.sql; do
  docker compose exec -T db psql -U "$DB_USER" -d "$DB_NAME" -v ON_ERROR_STOP=1 < "$archivo"
done
```

## Instalación sin Docker

### 1. Crear la base de datos

```bash
createdb -U postgres ad_ccess
```

### 2. Crear `backend/.env`

```bash
cp backend/.env.example backend/.env
```

Ajusta `DB_HOST=localhost`, credenciales, `JWT_SECRET` y datos del administrador.

### 3. Cargar esquema y migraciones

```bash
psql -U postgres -d ad_ccess -f db_distribucion/esquema.sql

for archivo in db_distribucion/migraciones/*.sql; do
  psql -U postgres -d ad_ccess -v ON_ERROR_STOP=1 -f "$archivo"
done
```

### 4. Instalar dependencias y crear el administrador

```bash
cd backend
npm install
npm run seed
```

### 5. Levantar backend

```bash
npm run dev
```

### 6. Levantar frontend

En otra terminal:

```bash
cd Frontend/ad_ccess
npm install
npm run dev
```

Si el backend no está en `http://localhost:4000`, crea el archivo de entorno del frontend:

```bash
cp Frontend/ad_ccess/.env.example Frontend/ad_ccess/.env
```

Ajusta `VITE_API_URL` antes de `npm run dev`.

Frontend de desarrollo: `http://localhost:5173`.

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `PORT` | Sí | Puerto del backend |
| `DB_USER` | Sí | Usuario de PostgreSQL |
| `DB_PASSWORD` | Sí | Contraseña de PostgreSQL |
| `DB_NAME` | Sí | Nombre de la base de datos |
| `DB_HOST` | Sí | Host de la base (`localhost` local, `db` en Docker) |
| `DB_PORT` | Sí | Puerto de PostgreSQL |
| `JWT_SECRET` | Sí | Clave para firmar los tokens JWT |
| `ADMIN_NOMBRE` | No | Nombre del administrador inicial |
| `ADMIN_EMAIL` | Sí | Correo del administrador inicial |
| `ADMIN_IDENTIFICACION` | No | Identificación del administrador inicial |
| `ADMIN_PASSWORD` | Sí | Contraseña del administrador inicial |
| `VITE_API_URL` | No | URL del backend usada al compilar el frontend |

> `VITE_API_URL` se aplica en tiempo de compilación. Si cambias la URL, reconstruye el frontend.

## Acceso desde otro equipo de la red

Si el navegador se ejecuta en otro PC, `localhost` apunta a ese PC, no al servidor. Configura la IP o dominio del servidor:

```env
VITE_API_URL=http://192.168.1.50:4000/api
```

Luego reconstruye:

```bash
docker compose build --no-cache frontend
docker compose up -d frontend
```

También debes asegurarte de que el puerto `4000` sea accesible desde la red.

## Base de datos

- `db_distribucion/esquema.sql`: tablas, secuencias, índices, constraints y llaves foráneas. Sin datos.
- `db_distribucion/migraciones/`: cambios incrementales del esquema.
- El administrador inicial se crea con `backend/seed.js` usando `ADMIN_*`.
- No se incluyen visitantes, vehículos, minuta ni parqueadero de prueba.

### Crear el administrador manualmente

```bash
cd backend
npm run seed
```

El script:

- Espera a que el esquema esté disponible.
- No hace nada si ya existe un administrador.
- Falla con un mensaje claro si faltan `ADMIN_EMAIL` o `ADMIN_PASSWORD`.

## Roles

| Rol | Acceso principal |
|---|---|
| `admin` | Usuarios, configuración, parqueadero, minuta, historial |
| `conserje` | Visitantes, parqueadero, minuta, historial |
| `propietario` | Perfil, vehículos, familiares y estado de parqueadero |

## Estructura del proyecto

```text
.
├── backend/
│   ├── index.js
│   ├── seed.js
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── errors/
│       ├── middlewares/
│       ├── repositories/
│       ├── routes/
│       ├── services/
│       └── utils/
├── db_distribucion/
│   ├── Dockerfile
│   ├── esquema.sql
│   ├── init-migraciones.sh
│   └── migraciones/
├── Frontend/ad_ccess/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       └── utils/
├── specs/
├── docker-compose.yml
└── README.md
```

## Verificación

```bash
# Frontend
cd Frontend/ad_ccess
npm run lint
npm run build

# Backend
cd backend
node --check index.js
node --check src/services/*.js
```

## Solución de problemas

### El backend no conecta a la base

- Verifica que `DB_HOST` sea `db` dentro de Docker y `localhost` en local.
- Revisa `docker compose logs -f db`.
- Confirma que `DB_USER`, `DB_PASSWORD` y `DB_NAME` coincidan en `.env` y `backend/.env`.

### Faltan tablas o columnas

- Si el volumen ya existía, las migraciones no se aplicaron.
- Ejecuta las migraciones manualmente o recrea el volumen con `docker compose down -v` en un entorno de prueba.

### No aparece el administrador

- Revisa que `ADMIN_EMAIL` y `ADMIN_PASSWORD` estén definidos.
- Ejecuta `docker compose run --rm seed` o `cd backend && npm run seed`.
- Revisa los logs: `docker compose logs seed`.

### El frontend llama a `localhost` desde otro PC

- Configura `VITE_API_URL` con la IP del servidor.
- Reconstruye la imagen del frontend.

### Puerto ocupado

Cambia `PORT` en `.env` y reconstruye. Para el frontend, ajusta el mapeo de puertos en `docker-compose.yml`.

## Seguridad

- No subas archivos `.env` reales al repositorio.
- Cambia `JWT_SECRET`, la contraseña de PostgreSQL y la contraseña del administrador inicial.
- En producción, restringe CORS y no expongas PostgreSQL públicamente.
- Las fotos subidas se guardan en `backend/uploads/`; no se versionan en el repositorio.

## Estado actual

- Refactor de frontend por etapas completado.
- `npm run lint` y `npm run build` en verde.
- Sin suite de pruebas automatizadas todavía.
- La rotación de parqueadero es manual por vehículo (activo/inactivo y días). La rotación automática por grupos está pendiente.
