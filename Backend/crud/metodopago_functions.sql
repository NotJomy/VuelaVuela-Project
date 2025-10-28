-- =====================================================
-- FUNCIONES AUXILIARES para manejo de CVV encriptado
-- Fecha: 27 de octubre de 2025
-- =====================================================

-- Función para encriptar CVV (usando AES_ENCRYPT)
DELIMITER //
CREATE FUNCTION encrypt_cvv(cvv_plain VARCHAR(3), encryption_key VARCHAR(255))
RETURNS VARCHAR(255)
READS SQL DATA
DETERMINISTIC
BEGIN
    RETURN AES_ENCRYPT(cvv_plain, encryption_key);
END //
DELIMITER ;

-- Función para desencriptar CVV (usando AES_DECRYPT)
DELIMITER //
CREATE FUNCTION decrypt_cvv(cvv_encrypted VARCHAR(255), encryption_key VARCHAR(255))
RETURNS VARCHAR(3)
READS SQL DATA
DETERMINISTIC
BEGIN
    RETURN AES_DECRYPT(cvv_encrypted, encryption_key);
END //
DELIMITER ;

-- =====================================================
-- EJEMPLO DE USO DE LAS FUNCIONES
-- =====================================================

-- Ejemplo de inserción con CVV encriptado
/*
INSERT INTO metodopago (
    idmetodo,
    idcliente, 
    numerotarjeta, 
    fechavencimiento, 
    titular, 
    banco, 
    nombre_tarjeta, 
    cvv, 
    estilo_tarjeta
) VALUES (
    1,
    123, 
    '1234567890123456', 
    '2028-12-01', 
    'SAMUEL HERRERA', 
    'Mastercard', 
    'Mi Tarjeta Personal', 
    encrypt_cvv('123', 'tu_clave_secreta_aqui'), 
    'clasico'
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
-- PROCEDIMIENTO PARA VALIDAR ESTRUCTURA DE TARJETA
-- =====================================================

DELIMITER //
CREATE PROCEDURE validate_card_data(
    IN p_numero VARCHAR(20),
    IN p_banco ENUM('Mastercard', 'Visa'),
    OUT p_is_valid BOOLEAN,
    OUT p_message VARCHAR(255)
)
BEGIN
    DECLARE first_digit CHAR(1);
    
    SET first_digit = LEFT(REPLACE(p_numero, ' ', ''), 1);
    SET p_is_valid = TRUE;
    SET p_message = 'Tarjeta válida';
    
    -- Validar que el primer dígito coincida con el tipo de tarjeta
    IF p_banco = 'Visa' AND first_digit != '4' THEN
        SET p_is_valid = FALSE;
        SET p_message = 'Las tarjetas Visa deben comenzar con 4';
    ELSEIF p_banco = 'Mastercard' AND first_digit != '5' THEN
        SET p_is_valid = FALSE;
        SET p_message = 'Las tarjetas Mastercard deben comenzar con 5';
    END IF;
    
    -- Validar longitud
    IF LENGTH(REPLACE(p_numero, ' ', '')) != 16 THEN
        SET p_is_valid = FALSE;
        SET p_message = 'El número de tarjeta debe tener exactamente 16 dígitos';
    END IF;
    
END //
DELIMITER ;

-- =====================================================
-- TRIGGER para validar datos antes de insertar/actualizar
-- =====================================================

DELIMITER //
CREATE TRIGGER validate_metodopago_before_insert
BEFORE INSERT ON metodopago
FOR EACH ROW
BEGIN
    DECLARE is_valid BOOLEAN DEFAULT FALSE;
    DECLARE validation_message VARCHAR(255);
    
    -- Validar estructura de la tarjeta
    CALL validate_card_data(NEW.numerotarjeta, NEW.banco, is_valid, validation_message);
    
    IF NOT is_valid THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = validation_message;
    END IF;
    
    -- Validar que el nombre de tarjeta no esté vacío
    IF NEW.nombre_tarjeta IS NULL OR TRIM(NEW.nombre_tarjeta) = '' THEN
        SET NEW.nombre_tarjeta = 'Mi Tarjeta';
    END IF;
    
END //
DELIMITER ;

DELIMITER //
CREATE TRIGGER validate_metodopago_before_update
BEFORE UPDATE ON metodopago
FOR EACH ROW
BEGIN
    DECLARE is_valid BOOLEAN DEFAULT FALSE;
    DECLARE validation_message VARCHAR(255);
    
    -- Solo validar si se están cambiando los campos relevantes
    IF NEW.numerotarjeta != OLD.numerotarjeta OR NEW.banco != OLD.banco THEN
        CALL validate_card_data(NEW.numerotarjeta, NEW.banco, is_valid, validation_message);
        
        IF NOT is_valid THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = validation_message;
        END IF;
    END IF;
    
    -- Validar que el nombre de tarjeta no esté vacío
    IF NEW.nombre_tarjeta IS NULL OR TRIM(NEW.nombre_tarjeta) = '' THEN
        SET NEW.nombre_tarjeta = OLD.nombre_tarjeta;
    END IF;
    
END //
DELIMITER ;

-- =====================================================
-- NOTAS IMPORTANTES DE SEGURIDAD
-- =====================================================
/*
1. La clave de encriptación debe ser almacenada de forma segura, 
   preferiblemente como variable de entorno.

2. Considera usar un hash unidireccional para el CVV si no necesitas 
   desencriptarlo, solo validarlo.

3. Implementa logs de auditoría para el acceso a datos sensibles.

4. Considera usar VARCHAR(255) para el CVV encriptado ya que AES_ENCRYPT 
   puede generar strings de longitud variable.

5. En producción, considera usar procedimientos almacenados para todas 
   las operaciones que involucren datos de tarjetas.
*/