-- Script de corrección para el campo precio_original
-- Ejecutar solo si es necesario después de verificar con verify_precio_original.sql

-- 1. Verificar si hay vuelos con precio_original NULL
SELECT COUNT(*) as vuelos_sin_precio_original
FROM Vuelo 
WHERE precio_original IS NULL;

-- 2. Si hay vuelos con precio_original NULL, actualizarlos con el valor de costo
UPDATE Vuelo 
SET precio_original = costo 
WHERE precio_original IS NULL;

-- 3. Verificar que todos los vuelos ahora tengan precio_original
SELECT COUNT(*) as total_vuelos,
       COUNT(precio_original) as vuelos_con_precio_original
FROM Vuelo;

-- 4. Mostrar algunos ejemplos para verificar
SELECT idvuelo, codigovuelo, costo, precio_original,
       CASE 
         WHEN costo = precio_original THEN 'OK' 
         ELSE 'DIFERENTE' 
       END as status
FROM Vuelo 
LIMIT 10;