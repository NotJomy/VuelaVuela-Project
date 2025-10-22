-- Migración: Agregar columna clase y eliminar columna aerolinea
-- Fecha: 2025-10-22
-- Descripción: Reemplaza la columna aerolinea por clase con valores estandar/business

-- Agregar nueva columna clase
ALTER TABLE vuelos 
ADD COLUMN clase VARCHAR(10) NOT NULL DEFAULT 'estandar' 
CHECK (clase IN ('estandar', 'business'));

-- Eliminar la columna aerolinea
ALTER TABLE vuelos 
DROP COLUMN aerolinea;

-- Comentarios:
-- - La columna clase solo acepta valores 'estandar' y 'business'
-- - Por defecto todos los vuelos serán de clase 'estandar'
-- - Se eliminó completamente la columna aerolinea de la tabla vuelos
