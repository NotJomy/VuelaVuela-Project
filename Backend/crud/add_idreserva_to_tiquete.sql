-- Agregar columna idreserva a la tabla tiquete
-- Esto permite que un tiquete pueda estar asociado a una reserva o a una compra

ALTER TABLE tiquete 
ADD COLUMN IF NOT EXISTS idreserva INTEGER;

-- Agregar foreign key constraint para idreserva
ALTER TABLE tiquete 
ADD CONSTRAINT tiquete_idreserva_fkey 
FOREIGN KEY (idreserva) REFERENCES reserva(idreserva)
ON DELETE CASCADE;

-- Verificar la estructura actualizada
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'tiquete'
ORDER BY ordinal_position;
