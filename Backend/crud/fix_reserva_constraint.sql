-- Actualizar constraint de estado para permitir 'activa'
-- Estados observados en la base de datos: activa, cancelada, vencida

-- Primero, eliminar el constraint existente
ALTER TABLE reserva DROP CONSTRAINT IF EXISTS reserva_estado_check;

-- Crear el nuevo constraint con todos los estados necesarios
ALTER TABLE reserva ADD CONSTRAINT reserva_estado_check 
    CHECK (estado IN ('activa', 'cancelada', 'vencida', 'confirmada', 'pendiente'));

-- Verificar el cambio
SELECT 
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conname = 'reserva_estado_check';
