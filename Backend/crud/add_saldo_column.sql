-- Script para agregar columna saldo a la tabla metodopago
-- Fecha: 2025-11-08

-- Agregar columna saldo a metodopago
ALTER TABLE metodopago 
ADD COLUMN IF NOT EXISTS saldo DECIMAL(10,2) DEFAULT 0.00;

-- Asignar saldos iniciales aleatorios para tarjetas existentes
UPDATE metodopago 
SET saldo = (RANDOM() * 900000 + 100000)::DECIMAL(10,2)
WHERE saldo = 0.00 OR saldo IS NULL;

-- Verificar los cambios
SELECT idmetodo, nombre_tarjeta, numero_enmascarado, saldo 
FROM (
    SELECT 
        idmetodo,
        nombre_tarjeta,
        CONCAT(LEFT(numerotarjeta, 4), ' **** **** ', RIGHT(numerotarjeta, 4)) AS numero_enmascarado,
        saldo
    FROM metodopago 
    ORDER BY idmetodo DESC
    LIMIT 5
) AS tarjetas_con_saldo;

-- Comentario: La columna saldo almacena el balance disponible en cada tarjeta
-- con precisión de 2 decimales y valores por defecto entre 100,000 y 1,000,000