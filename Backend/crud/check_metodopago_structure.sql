-- Script para verificar estructura actual de metodopago
-- y mostrar datos de ejemplo

-- Verificar estructura de la tabla
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'metodopago' 
ORDER BY ordinal_position;

-- Mostrar algunos registros de ejemplo
SELECT * FROM metodopago LIMIT 3;