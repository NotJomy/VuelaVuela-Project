-- =====================================================
-- SCRIPT COMPLETO DE MIGRACIÓN - TABLA METODOPAGO
-- Ejecutar TODO de una vez - PostgreSQL
-- Fecha: 27 de octubre de 2025
-- =====================================================

-- PASO 1: Habilitar extensión de encriptación
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- PASO 2: Crear backup de seguridad
CREATE TABLE metodopago_backup AS SELECT * FROM metodopago;

-- PASO 3: Crear tipos ENUM personalizados
CREATE TYPE estilo_tarjeta_enum AS ENUM ('clasico', 'neon', 'minimalista', 'degradado');
CREATE TYPE banco_enum AS ENUM ('Mastercard', 'Visa');

-- PASO 4: Eliminar columna 'tipo'
ALTER TABLE metodopago DROP COLUMN IF EXISTS tipo;

-- PASO 5: Agregar nuevas columnas
ALTER TABLE metodopago ADD COLUMN nombre_tarjeta VARCHAR(100) NOT NULL DEFAULT 'Mi Tarjeta';
ALTER TABLE metodopago ADD COLUMN cvv VARCHAR(255) NOT NULL DEFAULT '';
ALTER TABLE metodopago ADD COLUMN estilo_tarjeta estilo_tarjeta_enum NOT NULL DEFAULT 'clasico';

-- PASO 6: Modificar columna banco (con migración de datos)
-- Agregar columna temporal
ALTER TABLE metodopago ADD COLUMN banco_temp banco_enum;

-- Migrar datos existentes (convertir a TEXT primero)
UPDATE metodopago SET banco_temp = 
  CASE 
    WHEN UPPER(banco::TEXT) LIKE '%MASTER%' THEN 'Mastercard'::banco_enum
    WHEN UPPER(banco::TEXT) LIKE '%VISA%' THEN 'Visa'::banco_enum
    WHEN LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '4' THEN 'Visa'::banco_enum
    WHEN LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '5' THEN 'Mastercard'::banco_enum
    ELSE 'Visa'::banco_enum
  END;

-- Eliminar columna original y renombrar
ALTER TABLE metodopago DROP COLUMN banco;
ALTER TABLE metodopago RENAME COLUMN banco_temp TO banco;
ALTER TABLE metodopago ALTER COLUMN banco SET NOT NULL;

-- PASO 7: Actualizar datos para campos nuevos
-- Nombres de tarjeta personalizados
UPDATE metodopago 
SET nombre_tarjeta = CASE 
    WHEN banco = 'Mastercard'::banco_enum THEN 'Mi Mastercard'
    WHEN banco = 'Visa'::banco_enum THEN 'Mi Visa'
    ELSE 'Mi Tarjeta'
END;

-- CVV temporal encriptado (los usuarios deberán actualizarlo)
UPDATE metodopago 
SET cvv = encode(encrypt('000'::bytea, 'clave_temporal_cambiar'::bytea, 'aes'), 'base64');

-- PASO 8: Crear funciones de encriptación
CREATE OR REPLACE FUNCTION encrypt_cvv(cvv_plain TEXT, encryption_key TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN encode(encrypt(cvv_plain::bytea, encryption_key::bytea, 'aes'), 'base64');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION decrypt_cvv(cvv_encrypted TEXT, encryption_key TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN convert_from(decrypt(decode(cvv_encrypted, 'base64'), encryption_key::bytea, 'aes'), 'UTF8');
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- PASO 9: Función de validación
CREATE OR REPLACE FUNCTION validate_card_data(p_numero VARCHAR(20), p_banco banco_enum)
RETURNS TABLE(is_valid BOOLEAN, message TEXT) AS $$
DECLARE
    first_digit CHAR(1);
    clean_number TEXT;
BEGIN
    clean_number := REPLACE(p_numero, ' ', '');
    first_digit := LEFT(clean_number, 1);
    
    IF LENGTH(clean_number) != 16 THEN
        RETURN QUERY SELECT FALSE, 'El número de tarjeta debe tener exactamente 16 dígitos';
        RETURN;
    END IF;
    
    IF p_banco = 'Visa' AND first_digit != '4' THEN
        RETURN QUERY SELECT FALSE, 'Las tarjetas Visa deben comenzar con 4';
        RETURN;
    ELSIF p_banco = 'Mastercard' AND first_digit != '5' THEN
        RETURN QUERY SELECT FALSE, 'Las tarjetas Mastercard deben comenzar con 5';
        RETURN;
    END IF;
    
    RETURN QUERY SELECT TRUE, 'Tarjeta válida';
END;
$$ LANGUAGE plpgsql;

-- PASO 10: Crear triggers de validación
CREATE OR REPLACE FUNCTION validate_metodopago_trigger()
RETURNS TRIGGER AS $$
DECLARE
    validation_result RECORD;
BEGIN
    SELECT * INTO validation_result FROM validate_card_data(NEW.numerotarjeta, NEW.banco);
    
    IF NOT validation_result.is_valid THEN
        RAISE EXCEPTION '%', validation_result.message;
    END IF;
    
    IF NEW.nombre_tarjeta IS NULL OR TRIM(NEW.nombre_tarjeta) = '' THEN
        NEW.nombre_tarjeta := 'Mi Tarjeta';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS validate_metodopago_before_insert ON metodopago;
CREATE TRIGGER validate_metodopago_before_insert
    BEFORE INSERT ON metodopago
    FOR EACH ROW
    EXECUTE FUNCTION validate_metodopago_trigger();

DROP TRIGGER IF EXISTS validate_metodopago_before_update ON metodopago;
CREATE TRIGGER validate_metodopago_before_update
    BEFORE UPDATE ON metodopago
    FOR EACH ROW
    EXECUTE FUNCTION validate_metodopago_trigger();

-- PASO 11: Función auxiliar para consultas enmascaradas
CREATE OR REPLACE FUNCTION get_masked_payment_methods(cliente_id INTEGER)
RETURNS TABLE(
    idmetodo INTEGER,
    nombre_tarjeta VARCHAR(100),
    numero_enmascarado TEXT,
    titular VARCHAR(100),
    banco banco_enum,
    estilo_tarjeta estilo_tarjeta_enum,
    fechavencimiento DATE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        mp.idmetodo,
        mp.nombre_tarjeta,
        CONCAT(LEFT(mp.numerotarjeta, 4), ' **** **** ', RIGHT(mp.numerotarjeta, 4)) AS numero_enmascarado,
        mp.titular,
        mp.banco,
        mp.estilo_tarjeta,
        mp.fechavencimiento
    FROM metodopago mp
    WHERE mp.idcliente = cliente_id
    ORDER BY mp.idmetodo DESC;
END;
$$ LANGUAGE plpgsql;

-- PASO 12: Crear índices
CREATE INDEX IF NOT EXISTS idx_metodopago_banco ON metodopago(banco);
CREATE INDEX IF NOT EXISTS idx_metodopago_estilo ON metodopago(estilo_tarjeta);
CREATE INDEX IF NOT EXISTS idx_metodopago_cliente ON metodopago(idcliente);

-- PASO 13: Agregar comentarios
COMMENT ON COLUMN metodopago.nombre_tarjeta IS 'Nombre personalizado que el cliente le da a su tarjeta';
COMMENT ON COLUMN metodopago.cvv IS 'Código CVV encriptado de la tarjeta';
COMMENT ON COLUMN metodopago.estilo_tarjeta IS 'Estilo visual de la tarjeta seleccionado por el cliente';
COMMENT ON COLUMN metodopago.banco IS 'Tipo de tarjeta: solo Mastercard o Visa';

-- PASO 14: Actualizar estadísticas
ANALYZE metodopago;

-- PASO 15: Verificación final
SELECT 
    'RESUMEN DE MIGRACIÓN' as titulo,
    COUNT(*) as total_registros,
    COUNT(CASE WHEN nombre_tarjeta IS NOT NULL THEN 1 END) as con_nombre,
    COUNT(CASE WHEN cvv IS NOT NULL AND cvv != '' THEN 1 END) as con_cvv,
    COUNT(CASE WHEN banco IN ('Mastercard'::banco_enum, 'Visa'::banco_enum) THEN 1 END) as banco_valido
FROM metodopago;

-- Mostrar estructura final
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default 
FROM information_schema.columns 
WHERE table_name = 'metodopago' 
ORDER BY ordinal_position;

-- Mostrar distribución por banco y estilo
SELECT 
    banco,
    estilo_tarjeta,
    COUNT(*) as cantidad
FROM metodopago 
GROUP BY banco, estilo_tarjeta
ORDER BY banco, estilo_tarjeta;

-- MIGRACIÓN COMPLETADA ✅
SELECT '🎉 MIGRACIÓN COMPLETADA EXITOSAMENTE 🎉' as resultado;