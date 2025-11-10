-- Script para verificar la estructura de la tabla Vuelo
-- Ejecutar este script en la base de datos para verificar que el campo precio_original existe

-- Verificar que la columna precio_original existe
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'vuelo' 
AND column_name = 'precio_original';

-- Si la tabla se llama "Vuelo" (con mayúscula), usar esta consulta:
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'Vuelo' 
AND column_name = 'precio_original';

-- Verificar algunos vuelos existentes para ver si tienen precio_original
SELECT idvuelo, codigovuelo, costo, precio_original
FROM Vuelo 
LIMIT 5;