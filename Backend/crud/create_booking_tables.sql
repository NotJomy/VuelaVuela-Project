-- =========================================
-- SCRIPT DE MIGRACIÓN: SISTEMA DE COMPRAS Y RESERVAS
-- =========================================

-- 1. Crear tabla de viajeros para compras
CREATE TABLE IF NOT EXISTS viajeros_compra (
    idviajero SERIAL PRIMARY KEY,
    idcompra INTEGER NOT NULL,
    documento VARCHAR(20) NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    fechanacimiento DATE NOT NULL,
    genero VARCHAR(10) NOT NULL CHECK (genero IN ('M', 'F', 'Otro')),
    telefono VARCHAR(20) NOT NULL,
    correo VARCHAR(100) NOT NULL,
    nombrecontacto VARCHAR(100) NOT NULL,
    telefonocontacto VARCHAR(20) NOT NULL,
    numerosilla VARCHAR(10) NOT NULL,
    clase VARCHAR(20) NOT NULL CHECK (clase IN ('economica', 'primera')),
    FOREIGN KEY (idcompra) REFERENCES compra(idcompra) ON DELETE CASCADE
);

-- 2. Crear tabla de viajeros para reservas
CREATE TABLE IF NOT EXISTS viajeros_reserva (
    idviajero SERIAL PRIMARY KEY,
    idreserva INTEGER NOT NULL,
    documento VARCHAR(20) NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    fechanacimiento DATE NOT NULL,
    genero VARCHAR(10) NOT NULL CHECK (genero IN ('M', 'F', 'Otro')),
    telefono VARCHAR(20) NOT NULL,
    correo VARCHAR(100) NOT NULL,
    nombrecontacto VARCHAR(100) NOT NULL,
    telefonocontacto VARCHAR(20) NOT NULL,
    numerosilla VARCHAR(10) NOT NULL,
    clase VARCHAR(20) NOT NULL CHECK (clase IN ('economica', 'primera')),
    FOREIGN KEY (idreserva) REFERENCES reserva(idreserva) ON DELETE CASCADE
);

-- 3. Verificar que el campo asientos existe en la tabla vuelo (debería ser JSON)
-- Los asientos ya están gestionados como JSON en la tabla vuelo
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'vuelo' AND column_name = 'asientos') THEN
        RAISE NOTICE 'ADVERTENCIA: La tabla vuelo no tiene el campo asientos como JSON';
        -- Si no existe, se podría agregar aquí, pero deberías verificar tu estructura actual
    ELSE
        RAISE NOTICE 'OK: Campo asientos encontrado en tabla vuelo';
    END IF;
END $$;

-- 4. Agregar campos faltantes a la tabla compra (si no existen)
DO $$ 
BEGIN
    -- Agregar codigocompra si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'compra' AND column_name = 'codigocompra') THEN
        ALTER TABLE compra ADD COLUMN codigocompra VARCHAR(50) UNIQUE;
    END IF;

    -- Agregar referenciapago si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'compra' AND column_name = 'referenciapago') THEN
        ALTER TABLE compra ADD COLUMN referenciapago VARCHAR(100);
    END IF;

    -- Agregar estado si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'compra' AND column_name = 'estado') THEN
        ALTER TABLE compra ADD COLUMN estado VARCHAR(20) DEFAULT 'confirmada' CHECK (estado IN ('confirmada', 'cancelada'));
    END IF;
END $$;

-- 5. Agregar campos faltantes a la tabla reserva (si no existen)
DO $$ 
BEGIN
    -- Agregar codigoreserva si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'reserva' AND column_name = 'codigoreserva') THEN
        ALTER TABLE reserva ADD COLUMN codigoreserva VARCHAR(50) UNIQUE;
    END IF;

    -- Agregar fechaexpiracion si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'reserva' AND column_name = 'fechaexpiracion') THEN
        ALTER TABLE reserva ADD COLUMN fechaexpiracion TIMESTAMP NOT NULL DEFAULT (NOW() + INTERVAL '24 hours');
    END IF;

    -- Agregar estado si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'reserva' AND column_name = 'estado') THEN
        ALTER TABLE reserva ADD COLUMN estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'expirada'));
    END IF;

    -- Agregar totalreserva si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'reserva' AND column_name = 'totalreserva') THEN
        ALTER TABLE reserva ADD COLUMN totalreserva NUMERIC(10, 2);
    END IF;
END $$;

-- 6. Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_viajeros_compra_idcompra ON viajeros_compra(idcompra);
CREATE INDEX IF NOT EXISTS idx_viajeros_compra_documento ON viajeros_compra(documento);
CREATE INDEX IF NOT EXISTS idx_viajeros_reserva_idreserva ON viajeros_reserva(idreserva);
CREATE INDEX IF NOT EXISTS idx_viajeros_reserva_documento ON viajeros_reserva(documento);
CREATE INDEX IF NOT EXISTS idx_compra_idcliente ON compra(idcliente);
CREATE INDEX IF NOT EXISTS idx_compra_estado ON compra(estado);
CREATE INDEX IF NOT EXISTS idx_reserva_idcliente ON reserva(idcliente);
CREATE INDEX IF NOT EXISTS idx_reserva_estado ON reserva(estado);
CREATE INDEX IF NOT EXISTS idx_reserva_fechaexpiracion ON reserva(fechaexpiracion);
-- Índice GIN para búsquedas en JSON de asientos
CREATE INDEX IF NOT EXISTS idx_vuelo_asientos_gin ON vuelo USING GIN (asientos);

-- 7. Función para verificar disponibilidad de asientos en JSON
CREATE OR REPLACE FUNCTION verificar_disponibilidad_asientos(p_idvuelo INTEGER, p_clase VARCHAR, p_cantidad INTEGER)
RETURNS BOOLEAN AS $$
DECLARE
    asientos_json JSON;
    asientos_disponibles INTEGER;
BEGIN
    -- Obtener JSON de asientos del vuelo
    SELECT asientos INTO asientos_json FROM vuelo WHERE idvuelo = p_idvuelo;
    
    IF asientos_json IS NULL THEN
        RETURN FALSE;
    END IF;
    
    -- Contar asientos disponibles de la clase solicitada
    SELECT COUNT(*) INTO asientos_disponibles
    FROM json_array_elements(asientos_json) AS asiento
    WHERE asiento->>'estado' = 'disponible'
    AND CASE 
        WHEN p_clase = 'economica' THEN NOT (asiento->>'nombre' LIKE 'A2%')
        WHEN p_clase = 'primera' THEN asiento->>'nombre' LIKE 'A2%'
        ELSE FALSE
    END;
    
    RETURN asientos_disponibles >= p_cantidad;
END;
$$ LANGUAGE plpgsql;

-- 8. Función automática para expirar reservas (usando JSON)
CREATE OR REPLACE FUNCTION expirar_reservas_vencidas()
RETURNS VOID AS $$
DECLARE
    reserva_record RECORD;
    cantidad_viajeros INTEGER;
    asientos_json JSON;
    asientos_a_liberar TEXT[];
    asiento_nombre TEXT;
    nuevo_asientos_json JSON;
BEGIN
    -- Buscar reservas expiradas que aún estén pendientes
    FOR reserva_record IN 
        SELECT idreserva, idvuelo 
        FROM reserva 
        WHERE estado = 'pendiente' 
        AND fechaexpiracion < NOW()
    LOOP
        -- Obtener asientos a liberar de esta reserva
        SELECT array_agg(numerosilla) INTO asientos_a_liberar
        FROM viajeros_reserva
        WHERE idreserva = reserva_record.idreserva;
        
        cantidad_viajeros := array_length(asientos_a_liberar, 1);

        -- Obtener JSON de asientos actual
        SELECT asientos INTO asientos_json 
        FROM vuelo 
        WHERE idvuelo = reserva_record.idvuelo;

        -- Marcar asientos como disponibles en el JSON
        SELECT json_agg(
            CASE 
                WHEN elem->>'nombre' = ANY(asientos_a_liberar) 
                THEN json_build_object(
                    'nombre', elem->>'nombre',
                    'estado', 'disponible'
                )
                ELSE elem
            END
        ) INTO nuevo_asientos_json
        FROM json_array_elements(asientos_json) AS elem;

        -- Actualizar estado de la reserva
        UPDATE reserva 
        SET estado = 'expirada'
        WHERE idreserva = reserva_record.idreserva;

        -- Actualizar JSON de asientos y devolver asientos al vuelo
        UPDATE vuelo 
        SET asientos = nuevo_asientos_json,
            asientosdisponibles = asientosdisponibles + cantidad_viajeros
        WHERE idvuelo = reserva_record.idvuelo;

        RAISE NOTICE 'Reserva % expirada y % asientos liberados', reserva_record.idreserva, cantidad_viajeros;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- 9. Crear trigger para generar códigos automáticamente
CREATE OR REPLACE FUNCTION generar_codigo_compra()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.codigocompra IS NULL THEN
        NEW.codigocompra := 'CMP-' || UPPER(TO_HEX(EXTRACT(EPOCH FROM NOW())::INTEGER)) || '-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT), 1, 6));
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generar_codigo_reserva()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.codigoreserva IS NULL THEN
        NEW.codigoreserva := 'RSV-' || UPPER(TO_HEX(EXTRACT(EPOCH FROM NOW())::INTEGER)) || '-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT), 1, 6));
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear triggers
DROP TRIGGER IF EXISTS trigger_generar_codigo_compra ON compra;
CREATE TRIGGER trigger_generar_codigo_compra
BEFORE INSERT ON compra
FOR EACH ROW
EXECUTE FUNCTION generar_codigo_compra();

DROP TRIGGER IF EXISTS trigger_generar_codigo_reserva ON reserva;
CREATE TRIGGER trigger_generar_codigo_reserva
BEFORE INSERT ON reserva
FOR EACH ROW
EXECUTE FUNCTION generar_codigo_reserva();

-- 10. Generar asientos para vuelos existentes (ajusta según tus necesidades)
-- Esto generará 120 asientos económicos (6x20 filas) y 20 asientos primera clase (4x5 filas) para cada vuelo
DO $$
DECLARE
    vuelo_record RECORD;
BEGIN
    FOR vuelo_record IN SELECT idvuelo FROM vuelo LOOP
        PERFORM generar_asientos_vuelo(vuelo_record.idvuelo, 120, 20);
        RAISE NOTICE 'Asientos generados para vuelo %', vuelo_record.idvuelo;
    END LOOP;
END $$;

-- 11. Crear vista para consultas rápidas de compras con detalles
CREATE OR REPLACE VIEW vista_compras_completas AS
SELECT 
    c.idcompra,
    c.codigocompra,
    c.fechacompra,
    c.totalpagado,
    c.estado,
    c.idcliente,
    cl.nombre AS nombre_cliente,
    cl.apellido AS apellido_cliente,
    v.idvuelo,
    v.origen,
    v.destino,
    v.fechasalida,
    v.horasalida,
    v.fechallegada,
    v.horallegada,
    COUNT(vc.idviajero) AS cantidad_viajeros
FROM compra c
INNER JOIN cliente cl ON c.idcliente = cl.idcliente
INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
LEFT JOIN viajeros_compra vc ON c.idcompra = vc.idcompra
GROUP BY c.idcompra, c.codigocompra, c.fechacompra, c.totalpagado, c.estado, 
         c.idcliente, cl.nombre, cl.apellido, v.idvuelo, v.origen, v.destino, 
         v.fechasalida, v.horasalida, v.fechallegada, v.horallegada;

-- 12. Crear vista para consultas rápidas de reservas con detalles
CREATE OR REPLACE VIEW vista_reservas_completas AS
SELECT 
    r.idreserva,
    r.codigoreserva,
    r.fechareserva,
    r.fechaexpiracion,
    r.estado,
    r.idcliente,
    cl.nombre AS nombre_cliente,
    cl.apellido AS apellido_cliente,
    v.idvuelo,
    v.origen,
    v.destino,
    v.fechasalida,
    v.horasalida,
    v.fechallegada,
    v.horallegada,
    v.costo,
    COUNT(vr.idviajero) AS cantidad_viajeros,
    CASE 
        WHEN r.fechaexpiracion < NOW() THEN 'Expirada'
        WHEN r.fechaexpiracion - NOW() < INTERVAL '1 hour' THEN 'Por expirar'
        ELSE 'Activa'
    END AS estado_tiempo
FROM reserva r
INNER JOIN cliente cl ON r.idcliente = cl.idcliente
INNER JOIN vuelo v ON r.idvuelo = v.idvuelo
LEFT JOIN viajeros_reserva vr ON r.idreserva = vr.idreserva
GROUP BY r.idreserva, r.codigoreserva, r.fechareserva, r.fechaexpiracion, r.estado,
         r.idcliente, cl.nombre, cl.apellido, v.idvuelo, v.origen, v.destino,
         v.fechasalida, v.horasalida, v.fechallegada, v.horallegada, v.costo;

-- =========================================
-- SCRIPT COMPLETADO
-- =========================================

-- Para verificar que todo se creó correctamente:
SELECT 'Tablas creadas:' AS verificacion;
SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename IN ('viajeros_compra', 'viajeros_reserva', 'asientos');

SELECT 'Índices creados:' AS verificacion;
SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND tablename IN ('viajeros_compra', 'viajeros_reserva', 'asientos', 'compra', 'reserva');

SELECT 'Funciones creadas:' AS verificacion;
SELECT routine_name FROM information_schema.routines WHERE routine_schema = 'public' AND routine_name LIKE '%asientos%' OR routine_name LIKE '%reserva%';

COMMIT;
