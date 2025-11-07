-- =====================================================================================
-- SCRIPT ALTERNATIVO PARA AGREGAR CAMPO DE DESCUENTO (Tabla con mayúsculas)
-- Sistema: VuelaVuela Project
-- Descripción: Agrega el campo precio_original para manejar descuentos
-- Nota: Este script es para si tu tabla se llama "Vuelo" en lugar de "vuelos"
-- =====================================================================================

-- PASO 1: Agregar la columna precio_original a la tabla Vuelo
ALTER TABLE Vuelo 
ADD COLUMN IF NOT EXISTS precio_original DECIMAL(10,2);

-- PASO 2: Inicializar precio_original con el valor actual de precio o costo
-- (Ajusta el nombre del campo según tu esquema - puede ser "precio" o "costo")
UPDATE Vuelo 
SET precio_original = precio  -- Cambiar por "costo" si ese es el nombre del campo
WHERE precio_original IS NULL;

-- PASO 3: Establecer precio_original como NOT NULL
ALTER TABLE Vuelo 
ALTER COLUMN precio_original SET NOT NULL;

-- PASO 4: Comentario para documentar
COMMENT ON COLUMN Vuelo.precio_original IS 'Precio original del vuelo antes de descuentos aplicados';

-- PASO 5: Función para calcular descuento
CREATE OR REPLACE FUNCTION calcular_descuento_porcentaje_vuelo(precio_original DECIMAL, precio_actual DECIMAL)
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

-- PASO 6: Vista para consultar con descuentos
CREATE OR REPLACE VIEW Vuelo_con_descuento AS
SELECT 
    v.*,
    calcular_descuento_porcentaje_vuelo(v.precio_original, v.precio) AS descuento_porcentaje,
    (v.precio_original - v.precio) AS descuento_monto,
    CASE 
        WHEN v.precio = 0 THEN 'GRATUITO'
        WHEN v.precio_original = v.precio THEN 'SIN_DESCUENTO'
        WHEN v.precio < v.precio_original THEN 'CON_DESCUENTO'
        ELSE 'PRECIO_INCREMENTADO'
    END AS tipo_precio
FROM Vuelo v;

-- Verificación
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'Vuelo' 
AND column_name = 'precio_original';