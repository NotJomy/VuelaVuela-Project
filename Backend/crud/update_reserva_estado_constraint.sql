-- Actualizar constraint del estado de reserva para incluir 'activa'
DO $$ 
BEGIN
    -- Eliminar el constraint existente si existe
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reserva_estado_check') THEN
        ALTER TABLE reserva DROP CONSTRAINT reserva_estado_check;
        RAISE NOTICE 'Constraint reserva_estado_check eliminado';
    END IF;
    
    -- Agregar el nuevo constraint con 'activa' incluida
    ALTER TABLE reserva ADD CONSTRAINT reserva_estado_check 
        CHECK (estado IN ('pendiente', 'activa', 'confirmada', 'cancelada', 'expirada'));
    
    RAISE NOTICE 'Nuevo constraint reserva_estado_check agregado con soporte para estado "activa"';
END $$;
