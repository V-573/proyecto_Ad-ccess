-- Módulo de parqueadero: movimientos de vehículos, rotación y salida de vehículo visitante.
-- No elimina datos: agrega estructuras y respalda la salida de vehículos históricos.

BEGIN;

CREATE TABLE IF NOT EXISTS public.movimientos_parqueadero (
    id serial PRIMARY KEY,
    vehiculo_id integer REFERENCES public.vehiculos(id) ON DELETE SET NULL,
    usuario_id integer REFERENCES public.usuarios(id) ON DELETE SET NULL,
    casa_apto character varying(20),
    placa character varying(20) NOT NULL,
    origen character varying(15) NOT NULL,
    registrado_por integer REFERENCES public.usuarios(id) ON DELETE SET NULL,
    fecha_entrada timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_salida timestamp without time zone,
    observaciones text,
    CONSTRAINT movimientos_parqueadero_origen_check
        CHECK (origen IN ('propietario', 'externo'))
);

CREATE UNIQUE INDEX IF NOT EXISTS movimientos_parqueadero_placa_activa_uidx
    ON public.movimientos_parqueadero (placa)
    WHERE fecha_salida IS NULL;

CREATE INDEX IF NOT EXISTS movimientos_parqueadero_fecha_salida_idx
    ON public.movimientos_parqueadero (fecha_salida);

ALTER TABLE public.vehiculos
    ADD COLUMN IF NOT EXISTS parqueadero_activo boolean NOT NULL DEFAULT true;

CREATE TABLE IF NOT EXISTS public.vehiculo_dias_parqueadero (
    vehiculo_id integer NOT NULL REFERENCES public.vehiculos(id) ON DELETE CASCADE,
    dia_semana smallint NOT NULL,
    PRIMARY KEY (vehiculo_id, dia_semana),
    CONSTRAINT vehiculo_dias_parqueadero_dia_check
        CHECK (dia_semana BETWEEN 1 AND 7)
);

-- Salida del vehículo de un visitante, independiente de la salida de la visita.
ALTER TABLE public.registros_acceso
    ADD COLUMN IF NOT EXISTS fecha_salida_vehiculo timestamp without time zone;

UPDATE public.registros_acceso
SET fecha_salida_vehiculo = fecha_salida
WHERE fecha_salida IS NOT NULL
  AND fecha_salida_vehiculo IS NULL;

CREATE INDEX IF NOT EXISTS registros_acceso_vehiculo_activo_idx
    ON public.registros_acceso (placa_vehiculo)
    WHERE fecha_salida_vehiculo IS NULL;

-- Una placa normalizada no puede repetirse entre vehículos registrados.
CREATE UNIQUE INDEX IF NOT EXISTS vehiculos_placa_normalizada_uidx
    ON public.vehiculos ((regexp_replace(upper(btrim(placa)), '[[:space:]]', '', 'g')));

COMMIT;
