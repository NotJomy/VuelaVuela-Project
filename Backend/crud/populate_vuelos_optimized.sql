-- ===================================================================
-- SCRIPT SQL OPTIMIZADO PARA POBLAR TABLA DE VUELOS
-- ===================================================================
-- Este script:
-- 1. Crea funciones SQL para generar asientos automáticamente
-- 2. Limpia la tabla de vuelos
-- 3. Inserta 100+ vuelos con datos variados
-- 4. Usa funciones automáticas en lugar de JSON hardcodeado
-- ===================================================================

-- PASO 1: CREAR FUNCIONES PARA GENERAR ASIENTOS AUTOMÁTICAMENTE
-- ===================================================================

-- Función para generar asientos nacionales (150 asientos)
CREATE OR REPLACE FUNCTION generar_asientos_nacionales()
RETURNS JSON AS $$
DECLARE
    asientos JSON[];
    letra CHAR;
    fila INT;
    asiento_obj JSON;
BEGIN
    asientos := ARRAY[]::JSON[];
    
    -- Generar 25 filas con 6 asientos cada una (A-F)
    FOR fila IN 1..25 LOOP
        FOR letra IN SELECT unnest(ARRAY['A', 'B', 'C', 'D', 'E', 'F']) LOOP
            asiento_obj := json_build_object(
                'nombre', letra || fila::text,
                'estado', 'disponible'
            );
            asientos := array_append(asientos, asiento_obj);
        END LOOP;
    END LOOP;
    
    RETURN array_to_json(asientos);
END;
$$ LANGUAGE plpgsql;

-- Función para generar asientos internacionales (250 asientos)
CREATE OR REPLACE FUNCTION generar_asientos_internacionales()
RETURNS JSON AS $$
DECLARE
    asientos JSON[];
    letra CHAR;
    fila INT;
    asiento_obj JSON;
    contador INT := 0;
BEGIN
    asientos := ARRAY[]::JSON[];
    
    -- Generar hasta 250 asientos (42 filas completas - 252 asientos, limitamos a 250)
    FOR fila IN 1..42 LOOP
        FOR letra IN SELECT unnest(ARRAY['A', 'B', 'C', 'D', 'E', 'F']) LOOP
            EXIT WHEN contador >= 250;
            
            asiento_obj := json_build_object(
                'nombre', letra || fila::text,
                'estado', 'disponible'
            );
            asientos := array_append(asientos, asiento_obj);
            contador := contador + 1;
        END LOOP;
        EXIT WHEN contador >= 250;
    END LOOP;
    
    RETURN array_to_json(asientos);
END;
$$ LANGUAGE plpgsql;

-- Función helper para generar asientos según tipo
CREATE OR REPLACE FUNCTION generar_asientos_por_tipo(tipo_vuelo VARCHAR)
RETURNS JSON AS $$
BEGIN
    IF tipo_vuelo = 'nacional' THEN
        RETURN generar_asientos_nacionales();
    ELSIF tipo_vuelo = 'internacional' THEN
        RETURN generar_asientos_internacionales();
    ELSE
        RAISE EXCEPTION 'Tipo de vuelo inválido: %', tipo_vuelo;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Función para generar fechas aleatorias en los próximos 3 meses
CREATE OR REPLACE FUNCTION fecha_aleatoria(dias_min INT DEFAULT 1, dias_max INT DEFAULT 90)
RETURNS DATE AS $$
BEGIN
    RETURN CURRENT_DATE + (RANDOM() * (dias_max - dias_min) + dias_min)::INT;
END;
$$ LANGUAGE plpgsql;

-- Función para generar horas aleatorias
CREATE OR REPLACE FUNCTION hora_aleatoria()
RETURNS TIME AS $$
DECLARE
    hora INT;
    minuto INT;
BEGIN
    hora := (RANDOM() * 23)::INT;
    minuto := (RANDOM() * 3)::INT * 15; -- 0, 15, 30, 45
    RETURN MAKE_TIME(hora, minuto, 0);
END;
$$ LANGUAGE plpgsql;

SELECT 'Funciones creadas correctamente.' as status;

-- PASO 2: LIMPIAR LA TABLA DE VUELOS
-- ===================================================================
TRUNCATE TABLE Vuelo RESTART IDENTITY CASCADE;

SELECT 'Tabla Vuelo limpiada correctamente. Iniciando inserción de nuevos datos...' as status;

-- PASO 3: INSERTAR VUELOS USANDO LAS FUNCIONES AUTOMÁTICAS
-- ===================================================================

-- VUELOS NACIONALES (80 vuelos) - Rutas principales con múltiples horarios
-- ===================================================================

-- Bogotá - Medellín (ida y vuelta, múltiples horarios)
INSERT INTO Vuelo (nombre, origen, destino, fechasalida, horasalida, fechallegada, horallegada, precio, duracion, tipo, asientos) VALUES
('VV001', 'Bogotá', 'Medellín', fecha_aleatoria(1, 30), '06:00', fecha_aleatoria(1, 30), '07:30', 180000, 90, 'nacional', generar_asientos_por_tipo('nacional')),
('VV002', 'Medellín', 'Bogotá', fecha_aleatoria(1, 30), '08:00', fecha_aleatoria(1, 30), '09:30', 185000, 90, 'nacional', generar_asientos_por_tipo('nacional')),
('VV003', 'Bogotá', 'Medellín', fecha_aleatoria(31, 60), '14:00', fecha_aleatoria(31, 60), '15:30', 190000, 90, 'nacional', generar_asientos_por_tipo('nacional')),
('VV004', 'Medellín', 'Bogotá', fecha_aleatoria(31, 60), '16:00', fecha_aleatoria(31, 60), '17:30', 195000, 90, 'nacional', generar_asientos_por_tipo('nacional')),
('VV005', 'Bogotá', 'Medellín', fecha_aleatoria(61, 90), '19:00', fecha_aleatoria(61, 90), '20:30', 200000, 90, 'nacional', generar_asientos_por_tipo('nacional')),

-- Bogotá - Cali (ida y vuelta, múltiples horarios)
('VV006', 'Bogotá', 'Cali', fecha_aleatoria(1, 30), '07:00', fecha_aleatoria(1, 30), '08:15', 220000, 75, 'nacional', generar_asientos_por_tipo('nacional')),
('VV007', 'Cali', 'Bogotá', fecha_aleatoria(1, 30), '09:00', fecha_aleatoria(1, 30), '10:15', 225000, 75, 'nacional', generar_asientos_por_tipo('nacional')),
('VV008', 'Bogotá', 'Cali', fecha_aleatoria(31, 60), '15:00', fecha_aleatoria(31, 60), '16:15', 230000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),
('VV009', 'Cali', 'Bogotá', fecha_aleatoria(31, 60), '17:00', fecha_aleatoria(31, 60), '18:15', 235000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),
('VV010', 'Bogotá', 'Cali', fecha_aleatoria(61, 90), '20:00', fecha_aleatoria(61, 90), '21:15', 240000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),

-- Bogotá - Cartagena (ida y vuelta, múltiples horarios)
('VV011', 'Bogotá', 'Cartagena', fecha_aleatoria(1, 30), '06:30', fecha_aleatoria(1, 30), '08:00', 280000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV012', 'Cartagena', 'Bogotá', fecha_aleatoria(1, 30), '10:00', fecha_aleatoria(1, 30), '11:30', 285000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV013', 'Bogotá', 'Cartagena', fecha_aleatoria(31, 60), '13:00', fecha_aleatoria(31, 60), '14:30', 290000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV014', 'Cartagena', 'Bogotá', fecha_aleatoria(31, 60), '16:30', fecha_aleatoria(31, 60), '18:00', 295000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV015', 'Bogotá', 'Cartagena', fecha_aleatoria(61, 90), '18:30', fecha_aleatoria(61, 90), '20:00', 300000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),

-- Medellín - Cali (ida y vuelta)
('VV016', 'Medellín', 'Cali', fecha_aleatoria(1, 30), '08:00', fecha_aleatoria(1, 30), '09:00', 160000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV017', 'Cali', 'Medellín', fecha_aleatoria(1, 30), '11:00', fecha_aleatoria(1, 30), '12:00', 165000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV018', 'Medellín', 'Cali', fecha_aleatoria(31, 60), '14:30', fecha_aleatoria(31, 60), '15:30', 170000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV019', 'Cali', 'Medellín', fecha_aleatoria(31, 60), '17:30', fecha_aleatoria(31, 60), '18:30', 175000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV020', 'Medellín', 'Cali', fecha_aleatoria(61, 90), '20:00', fecha_aleatoria(61, 90), '21:00', 180000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),

-- Medellín - Cartagena (ida y vuelta)
('VV021', 'Medellín', 'Cartagena', fecha_aleatoria(1, 30), '07:30', fecha_aleatoria(1, 30), '08:45', 250000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),
('VV022', 'Cartagena', 'Medellín', fecha_aleatoria(1, 30), '10:30', fecha_aleatoria(1, 30), '11:45', 255000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),
('VV023', 'Medellín', 'Cartagena', fecha_aleatoria(31, 60), '15:30', fecha_aleatoria(31, 60), '16:45', 260000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),
('VV024', 'Cartagena', 'Medellín', fecha_aleatoria(31, 60), '18:00', fecha_aleatoria(31, 60), '19:15', 265000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),
('VV025', 'Medellín', 'Cartagena', fecha_aleatoria(61, 90), '21:00', fecha_aleatoria(61, 90), '22:15', 270000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),

-- Cali - Cartagena (ida y vuelta)
('VV026', 'Cali', 'Cartagena', fecha_aleatoria(1, 30), '09:00', fecha_aleatoria(1, 30), '10:30', 270000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV027', 'Cartagena', 'Cali', fecha_aleatoria(1, 30), '12:00', fecha_aleatoria(1, 30), '13:30', 275000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV028', 'Cali', 'Cartagena', fecha_aleatoria(31, 60), '16:00', fecha_aleatoria(31, 60), '17:30', 280000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV029', 'Cartagena', 'Cali', fecha_aleatoria(31, 60), '19:00', fecha_aleatoria(31, 60), '20:30', 285000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV030', 'Cali', 'Cartagena', fecha_aleatoria(61, 90), '21:30', fecha_aleatoria(61, 90), '23:00', 290000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),

-- Rutas adicionales nacionales (Barranquilla, Bucaramanga, Santa Marta)
('VV031', 'Bogotá', 'Barranquilla', fecha_aleatoria(1, 30), '06:00', fecha_aleatoria(1, 30), '07:45', 320000, '01:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV032', 'Barranquilla', 'Bogotá', fecha_aleatoria(1, 30), '09:00', fecha_aleatoria(1, 30), '10:45', 325000, '01:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV033', 'Bogotá', 'Bucaramanga', fecha_aleatoria(1, 30), '07:00', fecha_aleatoria(1, 30), '08:00', 200000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV034', 'Bucaramanga', 'Bogotá', fecha_aleatoria(1, 30), '10:00', fecha_aleatoria(1, 30), '11:00', 205000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV035', 'Medellín', 'Barranquilla', fecha_aleatoria(1, 30), '08:30', fecha_aleatoria(1, 30), '10:00', 280000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV036', 'Barranquilla', 'Medellín', fecha_aleatoria(1, 30), '11:30', fecha_aleatoria(1, 30), '13:00', 285000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV037', 'Cali', 'Bucaramanga', fecha_aleatoria(31, 60), '09:30', fecha_aleatoria(31, 60), '11:15', 350000, '01:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV038', 'Bucaramanga', 'Cali', fecha_aleatoria(31, 60), '13:30', fecha_aleatoria(31, 60), '15:15', 355000, '01:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV039', 'Bogotá', 'Santa Marta', fecha_aleatoria(61, 90), '06:30', fecha_aleatoria(61, 90), '08:30', 340000, '02:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV040', 'Santa Marta', 'Bogotá', fecha_aleatoria(61, 90), '10:30', fecha_aleatoria(61, 90), '12:30', 345000, '02:00', 'nacional', generar_asientos_por_tipo('nacional')),

-- Más vuelos nacionales para llegar a 80
('VV041', 'Cartagena', 'Barranquilla', fecha_aleatoria(1, 30), '07:00', fecha_aleatoria(1, 30), '08:00', 150000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV042', 'Barranquilla', 'Cartagena', fecha_aleatoria(1, 30), '09:30', fecha_aleatoria(1, 30), '10:30', 155000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV043', 'Medellín', 'Bucaramanga', fecha_aleatoria(31, 60), '08:00', fecha_aleatoria(31, 60), '09:30', 280000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV044', 'Bucaramanga', 'Medellín', fecha_aleatoria(31, 60), '11:00', fecha_aleatoria(31, 60), '12:30', 285000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV045', 'Cali', 'Santa Marta', fecha_aleatoria(61, 90), '09:00', fecha_aleatoria(61, 90), '11:30', 380000, '02:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV046', 'Santa Marta', 'Cali', fecha_aleatoria(61, 90), '13:00', fecha_aleatoria(61, 90), '15:30', 385000, '02:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV047', 'Bogotá', 'Pereira', fecha_aleatoria(1, 30), '06:30', fecha_aleatoria(1, 30), '07:30', 190000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV048', 'Pereira', 'Bogotá', fecha_aleatoria(1, 30), '09:00', fecha_aleatoria(1, 30), '10:00', 195000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV049', 'Medellín', 'Pereira', fecha_aleatoria(31, 60), '07:30', fecha_aleatoria(31, 60), '08:15', 140000, '00:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV050', 'Pereira', 'Medellín', fecha_aleatoria(31, 60), '10:30', fecha_aleatoria(31, 60), '11:15', 145000, '00:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV051', 'Cali', 'Pereira', fecha_aleatoria(61, 90), '08:00', fecha_aleatoria(61, 90), '08:45', 120000, '00:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV052', 'Pereira', 'Cali', fecha_aleatoria(61, 90), '11:00', fecha_aleatoria(61, 90), '11:45', 125000, '00:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV053', 'Barranquilla', 'Santa Marta', fecha_aleatoria(1, 30), '08:30', fecha_aleatoria(1, 30), '09:15', 110000, '00:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV054', 'Santa Marta', 'Barranquilla', fecha_aleatoria(1, 30), '11:30', fecha_aleatoria(1, 30), '12:15', 115000, '00:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV055', 'Bucaramanga', 'Barranquilla', fecha_aleatoria(31, 60), '09:00', fecha_aleatoria(31, 60), '10:30', 250000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV056', 'Barranquilla', 'Bucaramanga', fecha_aleatoria(31, 60), '12:00', fecha_aleatoria(31, 60), '13:30', 255000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV057', 'Pereira', 'Cartagena', fecha_aleatoria(61, 90), '08:45', fecha_aleatoria(61, 90), '10:30', 300000, '01:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV058', 'Cartagena', 'Pereira', fecha_aleatoria(61, 90), '12:45', fecha_aleatoria(61, 90), '14:30', 305000, '01:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV059', 'Pereira', 'Barranquilla', fecha_aleatoria(1, 30), '09:15', fecha_aleatoria(1, 30), '11:00', 320000, '01:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV060', 'Barranquilla', 'Pereira', fecha_aleatoria(1, 30), '13:15', fecha_aleatoria(1, 30), '15:00', 325000, '01:45', 'nacional', generar_asientos_por_tipo('nacional')),

-- Vuelos adicionales para completar 80 nacionales
('VV061', 'Bogotá', 'Medellín', fecha_aleatoria(10, 40), '12:00', fecha_aleatoria(10, 40), '13:30', 200000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV062', 'Medellín', 'Bogotá', fecha_aleatoria(10, 40), '15:00', fecha_aleatoria(10, 40), '16:30', 205000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV063', 'Bogotá', 'Cali', fecha_aleatoria(10, 40), '11:00', fecha_aleatoria(10, 40), '12:15', 250000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),
('VV064', 'Cali', 'Bogotá', fecha_aleatoria(10, 40), '14:00', fecha_aleatoria(10, 40), '15:15', 255000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),
('VV065', 'Bogotá', 'Cartagena', fecha_aleatoria(10, 40), '10:30', fecha_aleatoria(10, 40), '12:00', 310000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV066', 'Cartagena', 'Bogotá', fecha_aleatoria(10, 40), '14:30', fecha_aleatoria(10, 40), '16:00', 315000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV067', 'Medellín', 'Cali', fecha_aleatoria(10, 40), '12:30', fecha_aleatoria(10, 40), '13:30', 190000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV068', 'Cali', 'Medellín', fecha_aleatoria(10, 40), '16:30', fecha_aleatoria(10, 40), '17:30', 195000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV069', 'Medellín', 'Cartagena', fecha_aleatoria(10, 40), '13:30', fecha_aleatoria(10, 40), '14:45', 280000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),
('VV070', 'Cartagena', 'Medellín', fecha_aleatoria(10, 40), '17:00', fecha_aleatoria(10, 40), '18:15', 285000, '01:15', 'nacional', generar_asientos_por_tipo('nacional')),
('VV071', 'Cali', 'Cartagena', fecha_aleatoria(10, 40), '11:00', fecha_aleatoria(10, 40), '12:30', 300000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV072', 'Cartagena', 'Cali', fecha_aleatoria(10, 40), '15:00', fecha_aleatoria(10, 40), '16:30', 305000, '01:30', 'nacional', generar_asientos_por_tipo('nacional')),
('VV073', 'Bogotá', 'Barranquilla', fecha_aleatoria(10, 40), '13:00', fecha_aleatoria(10, 40), '14:45', 340000, '01:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV074', 'Barranquilla', 'Bogotá', fecha_aleatoria(10, 40), '16:00', fecha_aleatoria(10, 40), '17:45', 345000, '01:45', 'nacional', generar_asientos_por_tipo('nacional')),
('VV075', 'Bogotá', 'Bucaramanga', fecha_aleatoria(10, 40), '12:00', fecha_aleatoria(10, 40), '13:00', 220000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV076', 'Bucaramanga', 'Bogotá', fecha_aleatoria(10, 40), '15:00', fecha_aleatoria(10, 40), '16:00', 225000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV077', 'Bogotá', 'Santa Marta', fecha_aleatoria(10, 40), '11:30', fecha_aleatoria(10, 40), '13:30', 360000, '02:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV078', 'Santa Marta', 'Bogotá', fecha_aleatoria(10, 40), '15:30', fecha_aleatoria(10, 40), '17:30', 365000, '02:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV079', 'Bogotá', 'Pereira', fecha_aleatoria(10, 40), '13:30', fecha_aleatoria(10, 40), '14:30', 210000, '01:00', 'nacional', generar_asientos_por_tipo('nacional')),
('VV080', 'Pereira', 'Bogotá', fecha_aleatoria(10, 40), '16:30', fecha_aleatoria(10, 40), '17:30', 215000, '01:00', 'nacional', generar_asientos_por_tipo('nacional'));

SELECT 'Vuelos nacionales insertados: 80 vuelos con asientos generados automáticamente.' as status;

-- ===================================================================
-- VUELOS INTERNACIONALES (30 vuelos) - Destinos populares
-- ===================================================================

INSERT INTO Vuelo (codigovuelo, origen, destino, fechasalida, horasalida, fechallegada, horallegada, costo, duracion, tipo, asientos) VALUES

-- Bogotá - Internacional
('VVI001', 'Bogotá', 'Madrid', fecha_aleatoria(1, 30), '22:00', fecha_aleatoria(2, 31), '14:30', 2800000, '10:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI002', 'Madrid', 'Bogotá', fecha_aleatoria(5, 35), '16:00', fecha_aleatoria(6, 36), '04:30', 2850000, '10:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI003', 'Bogotá', 'París', fecha_aleatoria(1, 30), '21:30', fecha_aleatoria(2, 31), '15:00', 3200000, '11:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI004', 'París', 'Bogotá', fecha_aleatoria(5, 35), '17:30', fecha_aleatoria(6, 36), '05:00', 3250000, '11:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI005', 'Bogotá', 'Londres', fecha_aleatoria(1, 30), '20:45', fecha_aleatoria(2, 31), '13:15', 3400000, '12:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI006', 'Londres', 'Bogotá', fecha_aleatoria(5, 35), '15:45', fecha_aleatoria(6, 36), '03:15', 3450000, '12:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI007', 'Bogotá', 'Nueva York', fecha_aleatoria(1, 30), '23:15', fecha_aleatoria(2, 31), '07:45', 2600000, '08:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI008', 'Nueva York', 'Bogotá', fecha_aleatoria(5, 35), '10:15', fecha_aleatoria(5, 35), '18:45', 2650000, '08:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI009', 'Bogotá', 'Miami', fecha_aleatoria(1, 30), '19:00', fecha_aleatoria(1, 30), '23:30', 1800000, '04:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI010', 'Miami', 'Bogotá', fecha_aleatoria(5, 35), '01:00', fecha_aleatoria(5, 35), '05:30', 1850000, '04:30', 'internacional', generar_asientos_por_tipo('internacional')),

-- Medellín - Internacional
('VVI011', 'Medellín', 'Madrid', fecha_aleatoria(31, 60), '21:45', fecha_aleatoria(32, 61), '14:15', 2900000, '10:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI012', 'Madrid', 'Medellín', fecha_aleatoria(35, 65), '16:30', fecha_aleatoria(36, 66), '05:00', 2950000, '10:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI013', 'Medellín', 'París', fecha_aleatoria(31, 60), '22:15', fecha_aleatoria(32, 61), '15:45', 3300000, '11:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI014', 'París', 'Medellín', fecha_aleatoria(35, 65), '18:00', fecha_aleatoria(36, 66), '05:30', 3350000, '11:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI015', 'Medellín', 'Nueva York', fecha_aleatoria(31, 60), '23:45', fecha_aleatoria(32, 61), '08:15', 2700000, '08:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI016', 'Nueva York', 'Medellín', fecha_aleatoria(35, 65), '10:45', fecha_aleatoria(35, 65), '19:15', 2750000, '08:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI017', 'Medellín', 'Miami', fecha_aleatoria(31, 60), '18:30', fecha_aleatoria(31, 60), '23:00', 1900000, '04:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI018', 'Miami', 'Medellín', fecha_aleatoria(35, 65), '01:30', fecha_aleatoria(35, 65), '06:00', 1950000, '04:30', 'internacional', generar_asientos_por_tipo('internacional')),

-- Cali - Internacional
('VVI019', 'Cali', 'Madrid', fecha_aleatoria(61, 90), '22:30', fecha_aleatoria(62, 91), '15:00', 3000000, '10:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI020', 'Madrid', 'Cali', fecha_aleatoria(65, 95), '17:00', fecha_aleatoria(66, 96), '05:30', 3050000, '10:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI021', 'Cali', 'Nueva York', fecha_aleatoria(61, 90), '23:00', fecha_aleatoria(62, 91), '07:30', 2800000, '08:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI022', 'Nueva York', 'Cali', fecha_aleatoria(65, 95), '09:30', fecha_aleatoria(65, 95), '18:00', 2850000, '08:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI023', 'Cali', 'Miami', fecha_aleatoria(61, 90), '19:15', fecha_aleatoria(61, 90), '23:45', 2000000, '04:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI024', 'Miami', 'Cali', fecha_aleatoria(65, 95), '02:00', fecha_aleatoria(65, 95), '06:30', 2050000, '04:30', 'internacional', generar_asientos_por_tipo('internacional')),

-- Cartagena - Internacional (destinos turísticos)
('VVI025', 'Cartagena', 'Miami', fecha_aleatoria(1, 30), '18:45', fecha_aleatoria(1, 30), '23:15', 1750000, '04:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI026', 'Miami', 'Cartagena', fecha_aleatoria(5, 35), '00:45', fecha_aleatoria(5, 35), '05:15', 1800000, '04:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI027', 'Cartagena', 'Nueva York', fecha_aleatoria(31, 60), '20:30', fecha_aleatoria(32, 61), '05:00', 2500000, '08:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI028', 'Nueva York', 'Cartagena', fecha_aleatoria(35, 65), '08:00', fecha_aleatoria(35, 65), '16:30', 2550000, '08:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI029', 'Cartagena', 'Madrid', fecha_aleatoria(61, 90), '21:15', fecha_aleatoria(62, 91), '13:45', 2750000, '10:30', 'internacional', generar_asientos_por_tipo('internacional')),
('VVI030', 'Madrid', 'Cartagena', fecha_aleatoria(65, 95), '15:15', fecha_aleatoria(66, 96), '03:45', 2800000, '10:30', 'internacional', generar_asientos_por_tipo('internacional'));

SELECT 'Vuelos internacionales insertados: 30 vuelos con asientos generados automáticamente.' as status;

-- ===================================================================
-- ESTADÍSTICAS FINALES Y VALIDACIÓN
-- ===================================================================

-- Contar vuelos insertados
SELECT 
    'RESUMEN DE INSERCIÓN' as descripcion,
    COUNT(*) as total_vuelos_insertados,
    COUNT(CASE WHEN tipo = 'nacional' THEN 1 END) as vuelos_nacionales,
    COUNT(CASE WHEN tipo = 'internacional' THEN 1 END) as vuelos_internacionales
FROM Vuelo;

-- Mostrar algunos ejemplos insertados
SELECT 
    'EJEMPLOS INSERTADOS' as descripcion,
    codigovuelo, 
    origen, 
    destino, 
    fechasalida, 
    horasalida, 
    costo, 
    tipo
FROM Vuelo 
ORDER BY fechasalida, horasalida 
LIMIT 10;

-- Validar JSON de asientos (contar asientos por vuelo)
SELECT 
    'VALIDACIÓN DE ASIENTOS' as descripcion,
    nombre,
    tipo,
    json_array_length(asientos::json) as total_asientos,
    (SELECT COUNT(*) FROM json_array_elements(asientos::json) as asiento WHERE asiento->>'estado' = 'disponible') as asientos_disponibles
FROM Vuelo 
LIMIT 5;

-- Verificar que las funciones generaron correctamente los asientos
SELECT 
    'VERIFICACIÓN POR TIPO' as descripcion,
    tipo,
    MIN(json_array_length(asientos::json)) as min_asientos,
    MAX(json_array_length(asientos::json)) as max_asientos,
    AVG(json_array_length(asientos::json))::INT as promedio_asientos
FROM Vuelo 
GROUP BY tipo;

-- Limpiar funciones auxiliares (opcional)
-- DROP FUNCTION IF EXISTS fecha_aleatoria(INT, INT);
-- DROP FUNCTION IF EXISTS hora_aleatoria();

SELECT '=== SCRIPT OPTIMIZADO COMPLETADO EXITOSAMENTE ===' as status;
SELECT 'Total de vuelos: 110 (80 nacionales + 30 internacionales)' as resumen;
SELECT 'Asientos generados automáticamente por funciones SQL.' as detalle;