-- Permite registrar visitas dirigidas a la Administración de la unidad residencial.
-- No borra ni modifica registros existentes.

BEGIN;

ALTER TABLE public.registros_acceso
    DROP CONSTRAINT IF EXISTS registros_acceso_motivo_check;

ALTER TABLE public.registros_acceso
    ADD CONSTRAINT registros_acceso_motivo_check
    CHECK (motivo IN ('personal', 'trabajador', 'domicilio', 'mantenimiento', 'administracion'));

COMMIT;
