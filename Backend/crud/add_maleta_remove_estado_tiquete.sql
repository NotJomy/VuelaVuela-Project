-- Script para modificar la tabla tiquete
-- 1. Agregar columna maleta (boolean) - indica si el cliente compró maleta adicional
-- 2. Eliminar columna estado (ya no se usa)

-- Agregar columna maleta con valor por defecto false
ALTER TABLE tiquete 
ADD COLUMN IF NOT EXISTS maleta BOOLEAN DEFAULT false;

-- Eliminar columna estado si existe
ALTER TABLE tiquete 
DROP COLUMN IF EXISTS estado;

-- Verificar la estructura actualizada
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'tiquete'
ORDER BY ordinal_position;
