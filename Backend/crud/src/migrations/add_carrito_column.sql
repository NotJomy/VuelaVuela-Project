-- =====================================================================================
-- MIGRACIÓN: Agregar columna carrito a la tabla Cliente
-- Sistema: VuelaVuela Project
-- Descripción: Agrega una columna JSON para almacenar el carrito del cliente
-- Fecha: 2025-01-07
-- =====================================================================================

-- Agregar columna carrito a la tabla Cliente
ALTER TABLE Cliente ADD COLUMN IF NOT EXISTS carrito JSON DEFAULT '[]'::json;

-- Comentario explicativo de la columna
COMMENT ON COLUMN Cliente.carrito IS 'Carrito de compras del cliente almacenado como JSON. Contiene array de objetos con vuelos y cantidad de pasajeros';

-- Índice para mejorar consultas sobre el carrito (opcional, para consultas complejas futuras)
-- CREATE INDEX IF NOT EXISTS idx_cliente_carrito ON Cliente USING GIN (carrito);

-- Verificar que la columna se agregó correctamente
-- SELECT column_name, data_type, column_default 
-- FROM information_schema.columns 
-- WHERE table_name = 'cliente' AND column_name = 'carrito';