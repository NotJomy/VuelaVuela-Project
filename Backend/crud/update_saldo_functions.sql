-- Script para actualizar la función get_masked_payment_methods con saldo
-- Fecha: 2025-11-08

-- Actualizar función para incluir saldo
CREATE OR REPLACE FUNCTION get_masked_payment_methods(cliente_id INTEGER)
RETURNS TABLE(
    idmetodo INTEGER,
    nombre_tarjeta VARCHAR(100),
    numero_enmascarado TEXT,
    titular VARCHAR(100),
    banco banco_enum,
    estilo_tarjeta estilo_tarjeta_enum,
    fechavencimiento DATE,
    saldo DECIMAL(10,2)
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
        mp.fechavencimiento,
        COALESCE(mp.saldo, 0.00) AS saldo
    FROM metodopago mp
    WHERE mp.idcliente = cliente_id
    ORDER BY mp.idmetodo DESC;
END;
$$ LANGUAGE plpgsql;

-- Función para obtener saldo de una tarjeta específica
CREATE OR REPLACE FUNCTION get_tarjeta_saldo(tarjeta_id INTEGER)
RETURNS DECIMAL(10,2) AS $$
DECLARE
    tarjeta_saldo DECIMAL(10,2);
BEGIN
    SELECT COALESCE(saldo, 0.00) INTO tarjeta_saldo
    FROM metodopago
    WHERE idmetodo = tarjeta_id;
    
    RETURN COALESCE(tarjeta_saldo, 0.00);
END;
$$ LANGUAGE plpgsql;

-- Función para actualizar saldo de una tarjeta
CREATE OR REPLACE FUNCTION update_tarjeta_saldo(
    tarjeta_id INTEGER,
    nuevo_saldo DECIMAL(10,2)
)
RETURNS BOOLEAN AS $$
DECLARE
    affected_rows INTEGER;
BEGIN
    UPDATE metodopago 
    SET saldo = nuevo_saldo
    WHERE idmetodo = tarjeta_id;
    
    GET DIAGNOSTICS affected_rows = ROW_COUNT;
    
    RETURN affected_rows > 0;
END;
$$ LANGUAGE plpgsql;

-- Función para agregar saldo a una tarjeta
CREATE OR REPLACE FUNCTION add_saldo_to_tarjeta(
    tarjeta_id INTEGER,
    monto DECIMAL(10,2)
)
RETURNS DECIMAL(10,2) AS $$
DECLARE
    nuevo_saldo DECIMAL(10,2);
BEGIN
    UPDATE metodopago 
    SET saldo = COALESCE(saldo, 0.00) + monto
    WHERE idmetodo = tarjeta_id
    RETURNING saldo INTO nuevo_saldo;
    
    RETURN COALESCE(nuevo_saldo, 0.00);
END;
$$ LANGUAGE plpgsql;