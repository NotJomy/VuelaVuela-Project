-- Agregar campo totalreserva a la tabla reserva
DO $$ 
BEGIN
    -- Agregar totalreserva si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'reserva' AND column_name = 'totalreserva') THEN
        ALTER TABLE reserva ADD COLUMN totalreserva NUMERIC(10, 2);
        RAISE NOTICE 'Campo totalreserva agregado a la tabla reserva';
    ELSE
        RAISE NOTICE 'El campo totalreserva ya existe en la tabla reserva';
    END IF;
END $$;
