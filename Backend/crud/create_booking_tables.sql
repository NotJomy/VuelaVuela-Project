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

-- 3. Crear tabla de asientos
CREATE TABLE IF NOT EXISTS asientos (
    idasiento SERIAL PRIMARY KEY,
    idvuelo INTEGER NOT NULL,
    numerosilla VARCHAR(10) NOT NULL,
    clase VARCHAR(20) NOT NULL CHECK (clase IN ('economica', 'primera')),
    estado VARCHAR(20) NOT NULL DEFAULT 'disponible' CHECK (estado IN ('disponible', 'reservado', 'ocupado')),
    idcompra INTEGER,
    idreserva INTEGER,
    FOREIGN KEY (idvuelo) REFERENCES vuelo(idvuelo) ON DELETE CASCADE,
    FOREIGN KEY (idcompra) REFERENCES compra(idcompra) ON DELETE SET NULL,
    FOREIGN KEY (idreserva) REFERENCES reserva(idreserva) ON DELETE SET NULL,
    UNIQUE (idvuelo, numerosilla)
);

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
END $$;

-- 6. Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_viajeros_compra_idcompra ON viajeros_compra(idcompra);
CREATE INDEX IF NOT EXISTS idx_viajeros_compra_documento ON viajeros_compra(documento);
CREATE INDEX IF NOT EXISTS idx_viajeros_reserva_idreserva ON viajeros_reserva(idreserva);
CREATE INDEX IF NOT EXISTS idx_viajeros_reserva_documento ON viajeros_reserva(documento);
CREATE INDEX IF NOT EXISTS idx_asientos_idvuelo ON asientos(idvuelo);
CREATE INDEX IF NOT EXISTS idx_asientos_estado ON asientos(estado);
CREATE INDEX IF NOT EXISTS idx_compra_idcliente ON compra(idcliente);
CREATE INDEX IF NOT EXISTS idx_compra_estado ON compra(estado);
CREATE INDEX IF NOT EXISTS idx_reserva_idcliente ON reserva(idcliente);
CREATE INDEX IF NOT EXISTS idx_reserva_estado ON reserva(estado);
CREATE INDEX IF NOT EXISTS idx_reserva_fechaexpiracion ON reserva(fechaexpiracion);

-- 7. Función para generar asientos automáticamente para un vuelo
CREATE OR REPLACE FUNCTION generar_asientos_vuelo(p_idvuelo INTEGER, p_asientos_economica INTEGER, p_asientos_primera INTEGER)
RETURNS VOID AS $$
DECLARE
    i INTEGER;
BEGIN
    -- Generar asientos de clase económica (filas 1-20)
    FOR i IN 1..p_asientos_economica LOOP
        INSERT INTO asientos (idvuelo, numerosilla, clase, estado)
        VALUES (
            p_idvuelo,
            CONCAT(((i - 1) / 6 + 1)::TEXT, SUBSTRING('ABCDEF', (i - 1) % 6 + 1, 1)),
            'economica',
            'disponible'
        )
        ON CONFLICT (idvuelo, numerosilla) DO NOTHING;
    END LOOP;

    -- Generar asientos de primera clase (filas 21-25)
    FOR i IN 1..p_asientos_primera LOOP
        INSERT INTO asientos (idvuelo, numerosilla, clase, estado)
        VALUES (
            p_idvuelo,
            CONCAT((20 + (i - 1) / 4 + 1)::TEXT, SUBSTRING('ABCD', (i - 1) % 4 + 1, 1)),
            'primera',
            'disponible'
        )
        ON CONFLICT (idvuelo, numerosilla) DO NOTHING;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- 8. Función automática para expirar reservas
CREATE OR REPLACE FUNCTION expirar_reservas_vencidas()
RETURNS VOID AS $$
DECLARE
    reserva_record RECORD;
    cantidad_viajeros INTEGER;
BEGIN
    -- Buscar reservas expiradas que aún estén pendientes
    FOR reserva_record IN 
        SELECT idreserva, idvuelo 
        FROM reserva 
        WHERE estado = 'pendiente' 
        AND fechaexpiracion < NOW()
    LOOP
        -- Contar viajeros de esta reserva
        SELECT COUNT(*) INTO cantidad_viajeros
        FROM viajeros_reserva
        WHERE idreserva = reserva_record.idreserva;

        -- Liberar asientos
        UPDATE asientos 
        SET estado = 'disponible', idreserva = NULL
        WHERE idreserva = reserva_record.idreserva;

        -- Actualizar estado de la reserva
        UPDATE reserva 
        SET estado = 'expirada'
        WHERE idreserva = reserva_record.idreserva;

        -- Devolver asientos al vuelo
        UPDATE vuelo 
        SET asientosdisponibles = asientosdisponibles + cantidad_viajeros
        WHERE idvuelo = reserva_record.idvuelo;

        RAISE NOTICE 'Reserva % expirada y asientos liberados', reserva_record.idreserva;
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
