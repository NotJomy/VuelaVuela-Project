-- =====================================================================================
-- MIGRACIÓN PARA COMPATIBILIDAD CON ASIENTOS JSON
-- Fecha: 2025-10-22
-- Descripción: Actualiza vuelos existentes para usar la nueva estructura de asientos JSON
-- =====================================================================================

-- Paso 1: Verificar que la columna asientos existe
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vuelo' AND column_name = 'asientos'
    ) THEN
        ALTER TABLE Vuelo ADD COLUMN asientos JSON;
        RAISE NOTICE 'Columna asientos agregada exitosamente';
    ELSE
        RAISE NOTICE 'Columna asientos ya existe';
    END IF;
END $$;

-- Paso 2: Función para generar asientos automáticamente
CREATE OR REPLACE FUNCTION generar_asientos_vuelo(tipo_vuelo TEXT)
RETURNS JSON AS $$
DECLARE
    asientos JSON := '[]'::JSON;
    capacidad INTEGER;
    fila INTEGER := 1;
    letra CHAR(1);
    nombre_asiento TEXT;
    contador INTEGER := 0;
    letras_asientos CHAR(1)[] := ARRAY['A', 'B', 'C', 'D', 'E', 'F'];
    i INTEGER;
BEGIN
    -- Determinar capacidad según tipo
    IF tipo_vuelo = 'nacional' THEN
        capacidad := 150;
    ELSE
        capacidad := 250;
    END IF;
    
    -- Generar asientos
    WHILE contador < capacidad LOOP
        FOR i IN 1..6 LOOP
            EXIT WHEN contador >= capacidad;
            
            letra := letras_asientos[i];
            nombre_asiento := letra || fila::TEXT;
            
            asientos := asientos || jsonb_build_object(
                'nombre', nombre_asiento,
                'estado', 'disponible'
            )::json;
            
            contador := contador + 1;
        END LOOP;
        fila := fila + 1;
    END LOOP;
    
    RETURN asientos;
END;
$$ LANGUAGE plpgsql;

-- Paso 3: Actualizar vuelos existentes que no tienen asientos JSON
UPDATE Vuelo 
SET asientos = generar_asientos_vuelo(COALESCE(tipo, 'nacional'))
WHERE asientos IS NULL;

-- Paso 4: Mensaje de confirmación
SELECT 
    COUNT(*) as vuelos_actualizados,
    'Vuelos actualizados con estructura de asientos JSON' as mensaje
FROM Vuelo 
WHERE asientos IS NOT NULL;

-- Paso 5: Verificar la estructura
SELECT 
    idvuelo,
    codigovuelo,
    tipo,
    JSON_ARRAY_LENGTH(asientos) as total_asientos,
    (
        SELECT COUNT(*)
        FROM JSON_ARRAY_ELEMENTS(asientos) AS asiento
        WHERE asiento->>'estado' = 'disponible'
    ) as asientos_disponibles
FROM Vuelo
WHERE asientos IS NOT NULL
LIMIT 5;

-- Limpiar función temporal
DROP FUNCTION IF EXISTS generar_asientos_vuelo(TEXT);

-- =====================================================================================
-- ÍNDICES PARA MEJORAR RENDIMIENTO CON JSON
-- =====================================================================================

-- Índice para búsquedas de asientos disponibles
CREATE INDEX IF NOT EXISTS idx_vuelo_asientos_disponibles 
ON Vuelo USING GIN ((
    SELECT COUNT(*)
    FROM JSON_ARRAY_ELEMENTS(asientos) AS asiento
    WHERE asiento->>'estado' = 'disponible'
));

-- Índice compuesto para búsquedas de vuelos
CREATE INDEX IF NOT EXISTS idx_vuelo_search_optimized 
ON Vuelo (origen, destino, fechasalida, estado) 
WHERE estado = 'disponible';

SELECT 'Migración completada exitosamente. Sistema de asientos JSON activo.' as status;