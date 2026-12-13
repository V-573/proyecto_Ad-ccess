#!/bin/sh
set -e

echo "Aplicando migraciones de base de datos..."

for archivo in /docker-entrypoint-initdb.d/migraciones/*.sql; do
    echo "-> $archivo"
    psql \
        --username "$POSTGRES_USER" \
        --dbname "$POSTGRES_DB" \
        -v ON_ERROR_STOP=1 \
        -f "$archivo"
done

echo "Migraciones aplicadas correctamente."
