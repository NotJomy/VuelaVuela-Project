-- Migración para agregar campos de ubicación a la tabla Cliente
-- Ejecutar este script en PostgreSQL para agregar los campos estado y ciudad

-- Agregar columnas de estado y ciudad a la tabla Cliente
ALTER TABLE Cliente 
ADD COLUMN IF NOT EXISTS estado VARCHAR(100),
ADD COLUMN IF NOT EXISTS ciudad VARCHAR(100);

-- Comentarios para documentar las nuevas columnas
COMMENT ON COLUMN Cliente.estado IS 'Estado o provincia de nacimiento del cliente';
COMMENT ON COLUMN Cliente.ciudad IS 'Ciudad de nacimiento del cliente';

-- Verificar que las columnas se agregaron correctamente
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'cliente' 
AND column_name IN ('estado', 'ciudad');