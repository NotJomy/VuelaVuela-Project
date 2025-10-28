-- =====================================================
-- SCRIPT DE MIGRACIÓN para datos existentes - PostgreSQL
-- Fecha: 27 de octubre de 2025
-- Descripción: Migrar datos existentes después del ALTER TABLE
-- =====================================================

-- =====================================================
-- PASO 1: Backup de la tabla original (RECOMENDADO)
-- =====================================================
CREATE TABLE metodopago_backup AS SELECT * FROM metodopago;

-- =====================================================
-- PASO 2: Verificar estado actual
-- =====================================================

-- Verificamos qué datos tenemos
SELECT COUNT(*) as total_registros FROM metodopago;

-- Verificamos la estructura actual
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'metodopago' 
ORDER BY ordinal_position;

-- =====================================================
-- PASO 3: Migración de datos existentes
-- =====================================================

-- Actualizamos los valores por defecto para registros existentes
UPDATE metodopago 
SET nombre_tarjeta = CASE 
    WHEN banco::text ILIKE '%master%' THEN 'Mi Mastercard'
    WHEN banco::text ILIKE '%visa%' THEN 'Mi Visa'
    WHEN banco = 'Mastercard'::banco_enum THEN 'Mi Mastercard'
    WHEN banco = 'Visa'::banco_enum THEN 'Mi Visa'
    ELSE 'Mi Tarjeta'
END
WHERE nombre_tarjeta IS NULL OR nombre_tarjeta = '';

-- Para el CVV, necesitamos valores temporales encriptados
-- IMPORTANTE: En producción, necesitarás obtener estos datos del usuario nuevamente
UPDATE metodopago 
SET cvv = encrypt_cvv('000', 'clave_temporal_cambiar_en_produccion')
WHERE cvv IS NULL OR cvv = '';

-- Actualizar estilo por defecto
UPDATE metodopago 
SET estilo_tarjeta = 'clasico'::estilo_tarjeta_enum
WHERE estilo_tarjeta IS NULL;

-- =====================================================
-- PASO 4: Validar consistencia de datos
-- =====================================================

-- Corregir datos inconsistentes basándose en el primer dígito
UPDATE metodopago 
SET banco = CASE 
    WHEN LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '4' THEN 'Visa'::banco_enum
    WHEN LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '5' THEN 'Mastercard'::banco_enum
    ELSE banco -- mantener valor actual si no coincide con ningún patrón
END
WHERE (
    (banco = 'Visa'::banco_enum AND LEFT(REPLACE(numerotarjeta, ' ', ''), 1) != '4') OR
    (banco = 'Mastercard'::banco_enum AND LEFT(REPLACE(numerotarjeta, ' ', ''), 1) != '5')
);

-- =====================================================
-- PASO 5: Verificación de la migración
-- =====================================================

-- Verificar que todos los registros tienen los campos requeridos
SELECT 
    COUNT(*) as total,
    COUNT(CASE WHEN nombre_tarjeta IS NULL OR nombre_tarjeta = '' THEN 1 END) as sin_nombre,
    COUNT(CASE WHEN cvv IS NULL OR cvv = '' THEN 1 END) as sin_cvv,
    COUNT(CASE WHEN estilo_tarjeta IS NULL THEN 1 END) as sin_estilo,
    COUNT(CASE WHEN banco NOT IN ('Mastercard'::banco_enum, 'Visa'::banco_enum) THEN 1 END) as banco_invalido
FROM metodopago;

-- Ver una muestra de los datos migrados usando la función auxiliar
SELECT * FROM get_masked_payment_methods(123) LIMIT 5; -- Cambiar 123 por un ID válido

-- Verificar consistencia de tipos de tarjeta
SELECT 
    banco,
    LEFT(REPLACE(numerotarjeta, ' ', ''), 1) as primer_digito,
    COUNT(*) as cantidad,
    CASE 
        WHEN banco = 'Visa'::banco_enum AND LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '4' THEN 'Consistente'
        WHEN banco = 'Mastercard'::banco_enum AND LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '5' THEN 'Consistente'
        ELSE 'Inconsistente'
    END as estado
FROM metodopago 
GROUP BY banco, LEFT(REPLACE(numerotarjeta, ' ', ''), 1)
ORDER BY banco;

-- =====================================================
-- PASO 6: Limpieza de datos (opcional)
-- =====================================================

-- Eliminar registros duplicados si existen
-- (Ajusta los campos según tu lógica de negocio)
DELETE FROM metodopago 
WHERE idmetodo IN (
    SELECT idmetodo 
    FROM (
        SELECT idmetodo,
               ROW_NUMBER() OVER (
                   PARTITION BY idcliente, numerotarjeta 
                   ORDER BY idmetodo
               ) as rn
        FROM metodopago
    ) t 
    WHERE t.rn > 1
);

-- =====================================================
-- PASO 7: Optimización post-migración
-- =====================================================

-- Actualizar estadísticas de la tabla
ANALYZE metodopago;

-- Verificar el uso de índices
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM metodopago WHERE banco = 'Visa'::banco_enum;

EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM metodopago WHERE estilo_tarjeta = 'clasico'::estilo_tarjeta_enum;

-- =====================================================
-- PASO 8: Estadísticas finales
-- =====================================================

SELECT 
    banco,
    estilo_tarjeta,
    COUNT(*) as cantidad,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) as porcentaje
FROM metodopago 
GROUP BY banco, estilo_tarjeta
ORDER BY banco, estilo_tarjeta;

-- Verificar integridad referencial (si aplica)
SELECT 
    mp.idcliente,
    COUNT(mp.idmetodo) as num_tarjetas,
    STRING_AGG(mp.nombre_tarjeta, ', ') as nombres_tarjetas
FROM metodopago mp
GROUP BY mp.idcliente
HAVING COUNT(mp.idmetodo) > 3 -- Mostrar clientes con más de 3 tarjetas
ORDER BY num_tarjetas DESC;

-- =====================================================
-- FUNCIONES DE UTILIDAD POST-MIGRACIÓN
-- =====================================================

-- Función para generar reporte de migración
CREATE OR REPLACE FUNCTION migration_report()
RETURNS TABLE(
    campo TEXT,
    total_registros BIGINT,
    registros_validos BIGINT,
    registros_invalidos BIGINT,
    porcentaje_validos NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    WITH stats AS (
        SELECT 
            'nombre_tarjeta' as campo,
            COUNT(*) as total,
            COUNT(CASE WHEN nombre_tarjeta IS NOT NULL AND nombre_tarjeta != '' THEN 1 END) as validos
        FROM metodopago
        
        UNION ALL
        
        SELECT 
            'cvv' as campo,
            COUNT(*) as total,
            COUNT(CASE WHEN cvv IS NOT NULL AND cvv != '' THEN 1 END) as validos
        FROM metodopago
        
        UNION ALL
        
        SELECT 
            'estilo_tarjeta' as campo,
            COUNT(*) as total,
            COUNT(CASE WHEN estilo_tarjeta IS NOT NULL THEN 1 END) as validos
        FROM metodopago
        
        UNION ALL
        
        SELECT 
            'banco_consistente' as campo,
            COUNT(*) as total,
            COUNT(CASE 
                WHEN (banco = 'Visa'::banco_enum AND LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '4') OR
                     (banco = 'Mastercard'::banco_enum AND LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '5') 
                THEN 1 END) as validos
        FROM metodopago
    )
    SELECT 
        s.campo,
        s.total as total_registros,
        s.validos as registros_validos,
        s.total - s.validos as registros_invalidos,
        ROUND((s.validos * 100.0 / s.total), 2) as porcentaje_validos
    FROM stats s;
END;
$$ LANGUAGE plpgsql;

-- Ejecutar reporte de migración
SELECT * FROM migration_report();

-- =====================================================
-- NOTAS IMPORTANTES PARA LA MIGRACIÓN EN PostgreSQL
-- =====================================================
/*
1. SIEMPRE haz un backup antes de ejecutar estos scripts:
   pg_dump -U usuario -h localhost -d basededatos -t metodopago > metodopago_backup.sql

2. El CVV temporal deberá ser actualizado por los usuarios la próxima vez que inicien sesión

3. Los nombres de tarjeta por defecto pueden ser personalizados por los usuarios

4. Considera implementar una tarea programada para notificar a usuarios sobre la actualización

5. Verifica que la extensión pgcrypto esté disponible antes de usar funciones de encriptación

ORDEN DE EJECUCIÓN PARA PostgreSQL:
1. alter_metodopago_table.sql (versión corregida)
2. metodopago_functions_postgresql.sql  
3. migration_metodopago_postgresql.sql (este archivo)

DESPUÉS DE LA MIGRACIÓN:
- Actualiza tu código de backend para usar los nuevos tipos ENUM de PostgreSQL
- Actualiza las consultas para usar el casting adecuado (::banco_enum, ::estilo_tarjeta_enum)
- Implementa la encriptación del CVV usando pgcrypto
- Considera usar Row Level Security (RLS) para mayor seguridad
*/