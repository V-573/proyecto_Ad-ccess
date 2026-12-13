-- Amplía los motivos de visita permitidos en registros_acceso.
-- El frontend ya ofrece domicilio y mantenimiento.

ALTER TABLE public.registros_acceso
    DROP CONSTRAINT IF EXISTS registros_acceso_motivo_check;

ALTER TABLE public.registros_acceso
    ADD CONSTRAINT registros_acceso_motivo_check
    CHECK (motivo IN ('personal', 'trabajador', 'domicilio', 'mantenimiento'));
