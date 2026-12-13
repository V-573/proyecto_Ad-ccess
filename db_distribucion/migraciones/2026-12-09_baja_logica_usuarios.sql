-- Baja lógica de usuarios
-- Permite desactivar usuarios conservando el historial (visitas, minuta, unidad).

ALTER TABLE public.usuarios
    ADD COLUMN IF NOT EXISTS activo boolean NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS fecha_baja timestamp without time zone;
