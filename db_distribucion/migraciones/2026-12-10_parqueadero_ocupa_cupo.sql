-- Modelo de parqueadero global: una moto sin parqueadero de motos se registra sin ocupar cupo.
-- No elimina datos: agrega el indicador y lo respalda según la configuración actual.

BEGIN;

ALTER TABLE public.movimientos_parqueadero
    ADD COLUMN IF NOT EXISTS ocupa_cupo boolean NOT NULL DEFAULT true;

ALTER TABLE public.registros_acceso
    ADD COLUMN IF NOT EXISTS ocupa_cupo boolean NOT NULL DEFAULT true;

-- Motos registradas cuando la unidad no tiene parqueadero de motos: solo registro.
UPDATE public.movimientos_parqueadero
SET ocupa_cupo = FALSE
WHERE tipo_vehiculo = 'moto'
  AND NOT EXISTS (
      SELECT 1 FROM public.unidades_residenciales WHERE parqueaderos_motos > 0
  );

UPDATE public.registros_acceso
SET ocupa_cupo = FALSE
WHERE tiene_vehiculo = TRUE
  AND tipo_vehiculo = 'moto'
  AND NOT EXISTS (
      SELECT 1 FROM public.unidades_residenciales WHERE parqueaderos_motos > 0
  );

COMMIT;
