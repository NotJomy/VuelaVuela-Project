-- =====================================================
-- ALTER TABLE para modificar la tabla metodopago
-- Fecha: 27 de octubre de 2025
-- Descripción: Modificar estructura de tabla metodopago
-- =====================================================

-- Primero, creamos los tipos ENUM personalizados para PostgreSQL
CREATE TYPE estilo_tarjeta_enum AS ENUM ('clasico', 'neon', 'minimalista', 'degradado');
CREATE TYPE banco_enum AS ENUM ('Mastercard', 'Visa');

-- Eliminamos la columna 'tipo'
ALTER TABLE metodopago DROP COLUMN IF EXISTS tipo;

-- Agregamos la columna 'nombre_tarjeta' para que el cliente pueda personalizar el nombre
ALTER TABLE metodopago ADD COLUMN nombre_tarjeta VARCHAR(100) NOT NULL DEFAULT 'Mi Tarjeta';

-- Agregamos la columna 'cvv' encriptado para el código de seguridad
ALTER TABLE metodopago ADD COLUMN cvv VARCHAR(255) NOT NULL;

-- Agregamos la columna 'estilo_tarjeta' para guardar el estilo seleccionado
ALTER TABLE metodopago ADD COLUMN estilo_tarjeta estilo_tarjeta_enum NOT NULL DEFAULT 'clasico';

-- Modificamos la columna 'banco' para que solo permita Mastercard o Visa
-- Primero agregamos una columna temporal
ALTER TABLE metodopago ADD COLUMN banco_temp banco_enum;

-- Actualizamos los valores existentes
UPDATE metodopago SET banco_temp = 
  CASE 
    WHEN UPPER(banco) LIKE '%MASTER%' THEN 'Mastercard'::banco_enum
    WHEN UPPER(banco) LIKE '%VISA%' THEN 'Visa'::banco_enum
    WHEN LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '4' THEN 'Visa'::banco_enum
    WHEN LEFT(REPLACE(numerotarjeta, ' ', ''), 1) = '5' THEN 'Mastercard'::banco_enum
    ELSE 'Visa'::banco_enum
  END;

-- Eliminamos la columna original y renombramos la temporal
ALTER TABLE metodopago DROP COLUMN banco;
ALTER TABLE metodopago RENAME COLUMN banco_temp TO banco;
ALTER TABLE metodopago ALTER COLUMN banco SET NOT NULL;

-- Agregamos comentarios a las columnas para documentación (PostgreSQL syntax)
COMMENT ON COLUMN metodopago.nombre_tarjeta IS 'Nombre personalizado que el cliente le da a su tarjeta';
COMMENT ON COLUMN metodopago.cvv IS 'Código CVV encriptado de la tarjeta';
COMMENT ON COLUMN metodopago.estilo_tarjeta IS 'Estilo visual de la tarjeta seleccionado por el cliente';
COMMENT ON COLUMN metodopago.banco IS 'Tipo de tarjeta: solo Mastercard o Visa';

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_metodopago_banco ON metodopago(banco);
CREATE INDEX IF NOT EXISTS idx_metodopago_estilo ON metodopago(estilo_tarjeta);

-- =====================================================
-- VERIFICACIÓN: Consulta para ver la nueva estructura
-- =====================================================
DESCRIBE metodopago;

-- =====================================================
-- SCRIPT DE ROLLBACK (en caso de necesitar revertir)
-- =====================================================
/*
-- Para revertir los cambios (ejecutar solo si es necesario):

-- Eliminar índices
DROP INDEX IF EXISTS idx_metodopago_banco;
DROP INDEX IF EXISTS idx_metodopago_estilo;

-- Eliminar las nuevas columnas
ALTER TABLE metodopago DROP COLUMN IF EXISTS nombre_tarjeta;
ALTER TABLE metodopago DROP COLUMN IF EXISTS cvv;
ALTER TABLE metodopago DROP COLUMN IF EXISTS estilo_tarjeta;

-- Restaurar la columna banco como VARCHAR
ALTER TABLE metodopago ADD COLUMN banco_temp VARCHAR(100);
UPDATE metodopago SET banco_temp = banco::text;
ALTER TABLE metodopago DROP COLUMN banco;
ALTER TABLE metodopago RENAME COLUMN banco_temp TO banco;

-- Restaurar la columna tipo (ajustar según el tipo original)
ALTER TABLE metodopago ADD COLUMN tipo VARCHAR(50);

-- Eliminar los tipos ENUM personalizados
DROP TYPE IF EXISTS estilo_tarjeta_enum;
DROP TYPE IF EXISTS banco_enum;
*/