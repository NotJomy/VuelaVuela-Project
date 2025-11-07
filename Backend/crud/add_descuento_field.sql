-- =====================================================================================
-- SCRIPT PARA AGREGAR CAMPO DE DESCUENTO A LA TABLA DE VUELOS
-- Sistema: VuelaVuela Project
-- Descripción: Agrega el campo precio_original para manejar descuentos
-- Fecha: 2025-11-07
-- =====================================================================================

-- PASO 1: Agregar la columna precio_original a la tabla de vuelos
-- Esta columna almacenará el precio original antes de cualquier descuento
ALTER TABLE vuelos 
ADD COLUMN IF NOT EXISTS precio_original DECIMAL(10,2);

-- PASO 2: Inicializar precio_original con el valor actual de costo
-- Esto significa que inicialmente no hay descuento aplicado
UPDATE vuelos 
SET precio_original = costo 
WHERE precio_original IS NULL;

-- PASO 3: Establecer precio_original como NOT NULL después de la inicialización
ALTER TABLE vuelos 
ALTER COLUMN precio_original SET NOT NULL;

-- PASO 4: Agregar un comentario a la columna para documentar su propósito
COMMENT ON COLUMN vuelos.precio_original IS 'Precio original del vuelo antes de descuentos aplicados';

-- PASO 5: Crear una función para calcular el porcentaje de descuento
CREATE OR REPLACE FUNCTION calcular_descuento_porcentaje(precio_original DECIMAL, precio_actual DECIMAL)
RETURNS DECIMAL(5,2)
LANGUAGE SQL
IMMUTABLE
AS $$
    SELECT 
        CASE 
            WHEN precio_original = 0 THEN 0
            ELSE ROUND(((precio_original - precio_actual) / precio_original * 100)::DECIMAL, 2)
        END;
$$;

-- PASO 6: Crear una vista para consultar vuelos con información de descuento
CREATE OR REPLACE VIEW vuelos_con_descuento AS
SELECT 
    v.*,
    calcular_descuento_porcentaje(v.precio_original, v.costo) AS descuento_porcentaje,
    (v.precio_original - v.costo) AS descuento_monto,
    CASE 
        WHEN v.costo = 0 THEN 'GRATUITO'
        WHEN v.precio_original = v.costo THEN 'SIN_DESCUENTO'
        WHEN v.costo < v.precio_original THEN 'CON_DESCUENTO'
        ELSE 'PRECIO_INCREMENTADO'
    END AS tipo_precio
FROM vuelos v;

-- PASO 7: Agregar índice para optimizar consultas de descuento
CREATE INDEX IF NOT EXISTS idx_vuelos_precio_original ON vuelos(precio_original);
CREATE INDEX IF NOT EXISTS idx_vuelos_descuento ON vuelos(precio_original, costo);

-- =====================================================================================
-- VERIFICACIÓN DEL SCRIPT
-- =====================================================================================

-- Verificar que la columna fue agregada correctamente
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'vuelos' 
AND column_name = 'precio_original';

-- Verificar algunos vuelos con la nueva información de descuento
SELECT 
    codigovuelo,
    origen,
    destino,
    precio_original,
    costo,
    descuento_porcentaje,
    tipo_precio
FROM vuelos_con_descuento 
LIMIT 10;

-- =====================================================================================
-- CONSULTAS ÚTILES PARA USAR DESPUÉS
-- =====================================================================================

-- 1. Obtener todos los vuelos con descuento
-- SELECT * FROM vuelos_con_descuento WHERE tipo_precio = 'CON_DESCUENTO';

-- 2. Obtener vuelos gratuitos
-- SELECT * FROM vuelos_con_descuento WHERE tipo_precio = 'GRATUITO';

-- 3. Obtener vuelos por porcentaje de descuento
-- SELECT * FROM vuelos_con_descuento WHERE descuento_porcentaje >= 50;

-- 4. Actualizar precio aplicando descuento (ejemplo de uso)
-- UPDATE vuelos 
-- SET costo = precio_original * 0.7  -- 30% de descuento
-- WHERE codigovuelo = 'VV1234';

-- =====================================================================================
-- NOTAS IMPORTANTES
-- =====================================================================================
/*
1. El campo precio_original se inicializa con el valor actual de costo
2. Esto significa que todos los vuelos existentes no tendrán descuento inicialmente
3. Los futuros descuentos se aplicarán reduciendo el campo costo, manteniendo precio_original
4. La vista vuelos_con_descuento facilita las consultas con información de descuento
5. La función calcular_descuento_porcentaje es reutilizable y maneja casos edge
*/