# Imagen de PostgreSQL con esquema base y migraciones.
# Los datos de prueba NO se incluyen: la base inicia vacía.
FROM postgres:15-alpine

# 1. Esquema base (tablas, secuencias, índices, constraints y FKs)
COPY esquema.sql /docker-entrypoint-initdb.d/01_esquema.sql

# 2. Migraciones aplicadas en orden cronológico por el script
COPY migraciones/ /docker-entrypoint-initdb.d/migraciones/
COPY init-migraciones.sh /docker-entrypoint-initdb.d/02_migraciones.sh

RUN chmod +x /docker-entrypoint-initdb.d/02_migraciones.sh
