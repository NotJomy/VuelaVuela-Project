-- =====================================================
-- FUNCIONES AUXILIARES para manejo de CVV encriptado - PostgreSQL
-- Fecha: 27 de octubre de 2025
-- =====================================================

-- Extensión necesaria para funciones de encriptación en PostgreSQL
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Función para encriptar CVV usando pgcrypto
CREATE OR REPLACE FUNCTION encrypt_cvv(cvv_plain TEXT, encryption_key TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN encode(encrypt_iv(cvv_plain::bytea, encryption_key::bytea, gen_random_bytes(16), 'aes'), 'base64');
END;
$$ LANGUAGE plpgsql;

-- Función para desencriptar CVV usando pgcrypto
CREATE OR REPLACE FUNCTION decrypt_cvv(cvv_encrypted TEXT, encryption_key TEXT)
RETURNS TEXT AS $$
DECLARE
    decrypted_bytes BYTEA;
BEGIN
    -- Nota: Esta función es simplificada. En producción necesitarás manejar el IV por separado
    RETURN convert_from(decrypt(decode(cvv_encrypted, 'base64'), encryption_key::bytea, 'aes'), 'UTF8');
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL; -- Retorna NULL si no se puede desencriptar
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- FUNCIONES DE VALIDACIÓN
-- =====================================================

-- Función para validar estructura de tarjeta
CREATE OR REPLACE FUNCTION validate_card_data(
    p_numero VARCHAR(20),
    p_banco banco_enum
)
RETURNS TABLE(is_valid BOOLEAN, message TEXT) AS $$
DECLARE
    first_digit CHAR(1);
    clean_number TEXT;
BEGIN
    -- Limpiar el número de tarjeta
    clean_number := REPLACE(p_numero, ' ', '');
    first_digit := LEFT(clean_number, 1);
    
    -- Validar longitud
    IF LENGTH(clean_number) != 16 THEN
        RETURN QUERY SELECT FALSE, 'El número de tarjeta debe tener exactamente 16 dígitos';
        RETURN;
    END IF;
    
    -- Validar que el primer dígito coincida con el tipo de tarjeta
    IF p_banco = 'Visa' AND first_digit != '4' THEN
        RETURN QUERY SELECT FALSE, 'Las tarjetas Visa deben comenzar con 4';
        RETURN;
    ELSIF p_banco = 'Mastercard' AND first_digit != '5' THEN
        RETURN QUERY SELECT FALSE, 'Las tarjetas Mastercard deben comenzar con 5';
        RETURN;
    END IF;
    
    -- Si llega aquí, es válida
    RETURN QUERY SELECT TRUE, 'Tarjeta válida';
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TRIGGERS para validar datos antes de insertar/actualizar
-- =====================================================

-- Función que será llamada por el trigger
CREATE OR REPLACE FUNCTION validate_metodopago_trigger()
RETURNS TRIGGER AS $$
DECLARE
    validation_result RECORD;
BEGIN
    -- Validar estructura de la tarjeta
    SELECT * INTO validation_result FROM validate_card_data(NEW.numerotarjeta, NEW.banco);
    
    IF NOT validation_result.is_valid THEN
        RAISE EXCEPTION '%', validation_result.message;
    END IF;
    
    -- Validar que el nombre de tarjeta no esté vacío
    IF NEW.nombre_tarjeta IS NULL OR TRIM(NEW.nombre_tarjeta) = '' THEN
        NEW.nombre_tarjeta := 'Mi Tarjeta';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear triggers para INSERT y UPDATE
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

-- =====================================================
-- EJEMPLO DE USO DE LAS FUNCIONES
-- =====================================================

-- Ejemplo de inserción con CVV encriptado
/*
INSERT INTO metodopago (
    idcliente, 
    numerotarjeta, 
    fechavencimiento, 
    titular, 
    banco, 
    nombre_tarjeta, 
    cvv, 
    estilo_tarjeta
) VALUES (
    123, 
    '1234567890123456', 
    '2028-12-01', 
    'SAMUEL HERRERA', 
    'Mastercard'::banco_enum, 
    'Mi Tarjeta Personal', 
    encrypt_cvv('123', 'tu_clave_secreta_aqui'), 
    'clasico'::estilo_tarjeta_enum
);
*/

-- Ejemplo de consulta con CVV desencriptado (solo para administradores)
/*
SELECT 
    idmetodo,
    nombre_tarjeta,
    CONCAT(
        LEFT(numerotarjeta, 4), 
        ' **** **** ', 
        RIGHT(numerotarjeta, 4)
    ) AS numero_enmascarado,
    titular,
    banco,
    estilo_tarjeta,
    decrypt_cvv(cvv, 'tu_clave_secreta_aqui') AS cvv_plain
FROM metodopago 
WHERE idcliente = 123;
*/

-- =====================================================
-- FUNCIONES AUXILIARES ADICIONALES
-- =====================================================

-- Función para obtener métodos de pago enmascarados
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
        CONCAT(
            LEFT(mp.numerotarjeta, 4), 
            ' **** **** ', 
            RIGHT(mp.numerotarjeta, 4)
        ) AS numero_enmascarado,
        mp.titular,
        mp.banco,
        mp.estilo_tarjeta,
        mp.fechavencimiento
    FROM metodopago mp
    WHERE mp.idcliente = cliente_id
    ORDER BY mp.idmetodo DESC;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- NOTAS IMPORTANTES DE SEGURIDAD PARA PostgreSQL
-- =====================================================
/*
1. pgcrypto debe estar instalado: CREATE EXTENSION IF NOT EXISTS pgcrypto;

2. Para mayor seguridad, considera usar encrypt_iv() con un IV único por registro

3. La clave de encriptación debe ser almacenada de forma segura, 
   preferiblemente como variable de entorno.

4. En producción, considera usar políticas de RLS (Row Level Security)

5. Implementa logs de auditoría para el acceso a datos sensibles:
   CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
   
6. Ejemplo de función de encriptación más segura:
   CREATE OR REPLACE FUNCTION encrypt_cvv_secure(cvv_plain TEXT, encryption_key TEXT)
   RETURNS JSONB AS $$
   DECLARE
       iv_bytes BYTEA := gen_random_bytes(16);
       encrypted_bytes BYTEA;
   BEGIN
       encrypted_bytes := encrypt_iv(cvv_plain::bytea, encryption_key::bytea, iv_bytes, 'aes');
       RETURN jsonb_build_object(
           'iv', encode(iv_bytes, 'base64'),
           'data', encode(encrypted_bytes, 'base64')
       );
   END;
   $$ LANGUAGE plpgsql;
*/