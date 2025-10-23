-- =====================================================================================
-- SCRIPT COMPLETO: Generación automática de asientos JSON
-- Descripción: Script para generar automáticamente la estructura de asientos
-- según el tipo de vuelo (nacional = 150, internacional = 250)
-- =====================================================================================

-- Función auxiliar para determinar si un vuelo es nacional o internacional
-- y generar los asientos correspondientes

DELIMITER //

CREATE PROCEDURE GenerarAsientosVuelo()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE vuelo_id INT;
    DECLARE vuelo_origen VARCHAR(100);
    DECLARE vuelo_destino VARCHAR(100);
    DECLARE es_nacional BOOLEAN DEFAULT FALSE;
    DECLARE asientos_json JSON;
    DECLARE fila INT;
    DECLARE asiento_letra CHAR(1);
    DECLARE asiento_nombre VARCHAR(3);
    DECLARE contador_asientos INT DEFAULT 0;
    DECLARE max_asientos INT;
    
    -- Cursor para recorrer todos los vuelos
    DECLARE vuelo_cursor CURSOR FOR 
        SELECT id, origen, destino FROM Vuelo WHERE asientos IS NULL;
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    OPEN vuelo_cursor;
    
    vuelo_loop: LOOP
        FETCH vuelo_cursor INTO vuelo_id, vuelo_origen, vuelo_destino;
        
        IF done THEN
            LEAVE vuelo_loop;
        END IF;
        
        -- Determinar si es vuelo nacional (mismo país)
        SET es_nacional = (
            (vuelo_origen LIKE '%México%' OR vuelo_origen LIKE '%MX%' OR 
             vuelo_origen LIKE '%CDMX%' OR vuelo_origen LIKE '%Guadalajara%' OR 
             vuelo_origen LIKE '%Cancún%' OR vuelo_origen LIKE '%Monterrey%' OR
             vuelo_origen LIKE '%Mexico%') 
            AND 
            (vuelo_destino LIKE '%México%' OR vuelo_destino LIKE '%MX%' OR 
             vuelo_destino LIKE '%CDMX%' OR vuelo_destino LIKE '%Guadalajara%' OR 
             vuelo_destino LIKE '%Cancún%' OR vuelo_destino LIKE '%Monterrey%' OR
             vuelo_destino LIKE '%Mexico%')
        );
        
        -- Establecer número máximo de asientos
        IF es_nacional THEN
            SET max_asientos = 150; -- 25 filas x 6 asientos
        ELSE
            SET max_asientos = 250; -- ~42 filas x 6 asientos
        END IF;
        
        -- Inicializar JSON array
        SET asientos_json = JSON_ARRAY();
        SET contador_asientos = 0;
        
        -- Generar asientos
        SET fila = 1;
        WHILE contador_asientos < max_asientos DO
            -- Generar para cada letra de asiento (A, B, C, D, E, F)
            SET asiento_letra = 'A';
            WHILE asiento_letra <= 'F' AND contador_asientos < max_asientos DO
                SET asiento_nombre = CONCAT(asiento_letra, fila);
                
                -- Agregar asiento al JSON
                SET asientos_json = JSON_ARRAY_APPEND(
                    asientos_json, 
                    '$', 
                    JSON_OBJECT(
                        'nombre', asiento_nombre,
                        'estado', 'disponible'
                    )
                );
                
                SET contador_asientos = contador_asientos + 1;
                SET asiento_letra = CHAR(ASCII(asiento_letra) + 1);
            END WHILE;
            
            SET fila = fila + 1;
        END WHILE;
        
        -- Actualizar el vuelo con los asientos generados
        UPDATE Vuelo 
        SET asientos = asientos_json 
        WHERE id = vuelo_id;
        
    END LOOP;
    
    CLOSE vuelo_cursor;
END//

DELIMITER ;

-- Ejecutar el procedimiento
CALL GenerarAsientosVuelo();

-- Limpiar el procedimiento temporal
DROP PROCEDURE GenerarAsientosVuelo;