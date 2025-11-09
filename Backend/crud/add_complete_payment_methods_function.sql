-- Función para obtener métodos de pago SIN enmascarar (números completos)
CREATE OR REPLACE FUNCTION get_complete_payment_methods(cliente_id INTEGER)
RETURNS TABLE(
    idmetodo INTEGER,
    nombre_tarjeta VARCHAR(100),
    numerotarjeta VARCHAR(20),
    titular VARCHAR(100),
    banco banco_enum,
    estilo_tarjeta estilo_tarjeta_enum,
    fechavencimiento DATE,
    saldo NUMERIC(10,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        mp.idmetodo,
        mp.nombre_tarjeta,
        mp.numerotarjeta,  -- Número completo SIN enmascarar
        mp.titular,
        mp.banco,
        mp.estilo_tarjeta,
        mp.fechavencimiento,
        mp.saldo
    FROM metodopago mp
    WHERE mp.idcliente = cliente_id
    ORDER BY mp.idmetodo DESC;
END;
$$ LANGUAGE plpgsql;