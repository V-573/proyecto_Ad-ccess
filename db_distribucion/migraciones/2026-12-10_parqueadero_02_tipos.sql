-- Separación de parqueadero por tipo de vehículo (carro/moto).
-- No elimina datos: agrega columnas, normaliza tipos y respalda movimientos.

BEGIN;

ALTER TABLE public.unidades_residenciales
    ADD COLUMN IF NOT EXISTS parqueaderos_carros integer NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS parqueaderos_motos integer NOT NULL DEFAULT 0;

-- Unidades existentes: conservar la capacidad actual como carros.
UPDATE public.unidades_residenciales
SET parqueaderos_carros = parqueaderos_totales
WHERE parqueaderos_carros = 0
  AND parqueaderos_motos = 0
  AND parqueaderos_totales > 0;

ALTER TABLE public.movimientos_parqueadero
    ADD COLUMN IF NOT EXISTS tipo_vehiculo character varying(20);

-- Normalizar tipos existentes: "moto" si el texto la menciona, si no "carro".
UPDATE public.vehiculos
SET tipo = CASE
    WHEN upper(tipo) LIKE '%MOTO%' THEN 'moto'
    ELSE 'carro'
END
WHERE tipo IS NULL OR tipo NOT IN ('carro', 'moto');

-- Tipo de los movimientos históricos: se deduce del vehículo registrado.
UPDATE public.movimientos_parqueadero m
SET tipo_vehiculo = CASE
    WHEN upper(v.tipo) LIKE '%MOTO%' THEN 'moto'
    ELSE 'carro'
END
FROM public.vehiculos v
WHERE m.vehiculo_id = v.id
  AND m.tipo_vehiculo IS NULL;

UPDATE public.movimientos_parqueadero
SET tipo_vehiculo = 'carro'
WHERE tipo_vehiculo IS NULL;

-- Visitantes históricos con vehículo: sin dato previo se asume carro.
UPDATE public.registros_acceso
SET tipo_vehiculo = 'carro'
WHERE tiene_vehiculo = TRUE
  AND tipo_vehiculo IS NULL;

COMMIT;
