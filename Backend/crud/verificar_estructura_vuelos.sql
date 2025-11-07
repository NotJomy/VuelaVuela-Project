-- =====================================================================================
-- SCRIPT DE VERIFICACIÓN DE ESTRUCTURA DE TABLA DE VUELOS
-- Sistema: VuelaVuela Project
-- Descripción: Verifica la estructura actual de la tabla de vuelos
-- =====================================================================================

-- Verificar si existe tabla "vuelos" (minúscula)
SELECT 
    'Tabla: vuelos (minúscula)' as info,
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'vuelos' 
ORDER BY ordinal_position;

-- Verificar si existe tabla "Vuelo" (mayúscula)
SELECT 
    'Tabla: Vuelo (mayúscula)' as info,
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'Vuelo' 
ORDER BY ordinal_position;

-- Listar todas las tablas que contengan la palabra "vuelo"
SELECT 
    table_name,
    table_schema
FROM information_schema.tables 
WHERE table_name ILIKE '%vuelo%';

-- Verificar datos de ejemplo de la tabla (ajustar nombre según corresponda)
-- Descomenta la línea que corresponda a tu estructura:

-- Para tabla "vuelos":
-- SELECT codigovuelo, origen, destino, costo, precio FROM vuelos LIMIT 5;

-- Para tabla "Vuelo":
-- SELECT numero_vuelo, origen, destino, precio FROM Vuelo LIMIT 5;

-- =====================================================================================
-- INSTRUCCIONES
-- =====================================================================================
/*
1. Ejecuta este script primero para identificar tu estructura
2. Basándose en los resultados, usa:
   - add_descuento_field.sql si tu tabla es "vuelos" con campo "costo"
   - add_descuento_field_mayuscula.sql si tu tabla es "Vuelo" con campo "precio"
3. Si la estructura es diferente, ajusta los scripts según sea necesario
*/