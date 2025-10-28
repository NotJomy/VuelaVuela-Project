-- =====================================================
-- SCRIPT DE MIGRACIÓN para datos existentes
-- Fecha: 27 de octubre de 2025
-- Descripción: Migrar datos existentes después del ALTER TABLE
-- =====================================================

-- =====================================================
-- PASO 1: Backup de la tabla original (RECOMENDADO)
-- =====================================================
CREATE TABLE metodopago_backup AS SELECT * FROM metodopago;

-- =====================================================
-- PASO 2: Migración de datos existentes
-- =====================================================

-- Si ya tienes datos en la tabla, este script te ayudará a migrarlos
-- Primero verificamos qué datos tenemos
SELECT COUNT(*) as total_registros FROM metodopago;

-- Actualizamos los valores por defecto para registros existentes
UPDATE metodopago 
SET 
    nombre_tarjeta = CASE 
        WHEN banco = 'Mastercard' THEN 'Mi Mastercard'
        WHEN banco = 'Visa' THEN 'Mi Visa'
        ELSE 'Mi Tarjeta'
    END
WHERE nombre_tarjeta IS NULL OR nombre_tarjeta = '';

-- Para el CVV, si no tienes datos reales, puedes usar valores temporales encriptados
-- IMPORTANTE: En producción, necesitarás obtener estos datos del usuario nuevamente
UPDATE metodopago 
SET cvv = AES_ENCRYPT('000', 'clave_temporal_cambiar_en_produccion')
WHERE cvv IS NULL OR cvv = '';

-- Actualizar estilo por defecto
UPDATE metodopago 
SET estilo_tarjeta = 'clasico'
WHERE estilo_tarjeta IS NULL;

-- =====================================================
-- PASO 3: Convertir valores del campo banco si es necesario
-- =====================================================

-- Si tus datos actuales tienen valores diferentes, ajústalos
UPDATE metodopago 
SET banco = CASE 
    WHEN LOWER(banco) LIKE '%master%' THEN 'Mastercard'
    WHEN LOWER(banco) LIKE '%visa%' THEN 'Visa'
    WHEN LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '4' THEN 'Visa'
    WHEN LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '5' THEN 'Mastercard'
    ELSE 'Visa' -- valor por defecto
END;

-- =====================================================
-- PASO 4: Verificación de la migración
-- =====================================================

-- Verificar que todos los registros tienen los campos requeridos
SELECT 
    COUNT(*) as total,
    COUNT(CASE WHEN nombre_tarjeta IS NULL OR nombre_tarjeta = '' THEN 1 END) as sin_nombre,
    COUNT(CASE WHEN cvv IS NULL OR cvv = '' THEN 1 END) as sin_cvv,
    COUNT(CASE WHEN estilo_tarjeta IS NULL THEN 1 END) as sin_estilo,
    COUNT(CASE WHEN banco NOT IN ('Mastercard', 'Visa') THEN 1 END) as banco_invalido
FROM metodopago;

-- Ver una muestra de los datos migrados
SELECT 
    idmetodo,
    nombre_tarjeta,
    CONCAT(LEFT(numerotarjeta, 4), ' **** **** ', RIGHT(numerotarjeta, 4)) as numero_enmascarado,
    banco,
    estilo_tarjeta,
    titular,
    fechavencimiento
FROM metodopago 
LIMIT 5;

-- =====================================================
-- PASO 5: Limpieza de datos (opcional)
-- =====================================================

-- Eliminar registros duplicados si existen
-- (Ajusta los campos según tu lógica de negocio)
DELETE t1 FROM metodopago t1
INNER JOIN metodopago t2 
WHERE 
    t1.idmetodo > t2.idmetodo AND
    t1.idcliente = t2.idcliente AND 
    t1.numerotarjeta = t2.numerotarjeta;

-- =====================================================
-- PASO 6: Estadísticas finales
-- =====================================================

SELECT 
    banco,
    estilo_tarjeta,
    COUNT(*) as cantidad
FROM metodopago 
GROUP BY banco, estilo_tarjeta
ORDER BY banco, estilo_tarjeta;

-- =====================================================
-- NOTAS IMPORTANTES PARA LA MIGRACIÓN
-- =====================================================
/*
1. SIEMPRE haz un backup antes de ejecutar estos scripts
2. El CVV temporal deberá ser actualizado por los usuarios la próxima vez que inicien sesión
3. Los nombres de tarjeta por defecto pueden ser personalizados por los usuarios
4. Considera enviar un email a los usuarios notificando que deben actualizar su información de pago
5. Implementa validaciones en el frontend para que los usuarios reingresen su CVV real

ORDEN DE EJECUCIÓN:
1. alter_metodopago_table.sql
2. metodopago_functions.sql  
3. migration_metodopago.sql (este archivo)

DESPUÉS DE LA MIGRACIÓN:
- Actualiza tu código de backend para usar los nuevos campos
- Actualiza el frontend para capturar nombre_tarjeta, cvv y estilo_tarjeta
- Implementa la encriptación del CVV en tu aplicación
*/