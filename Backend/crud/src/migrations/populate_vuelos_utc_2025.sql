-- =====================================================================================
-- SCRIPT COMPLETO: Población de vuelos con horarios UTC
-- Fecha: 2025-11-02
-- Descripción: 
-- 1. Elimina todos los vuelos existentes
-- 2. Inserta vuelos nuevos con horarios en UTC universal
-- 3. Incluye asientos JSON automáticos según tipo de vuelo
-- 4. Vuelos realistas con duraciones menores a 10 días
-- =====================================================================================

-- PASO 1: Limpiar datos existentes
DELETE FROM Vuelo;

-- Reiniciar secuencia de ID
ALTER SEQUENCE vuelo_idvuelo_seq RESTART WITH 1;

-- ===================================  ==================================================
-- PASO 2: INSERTAR VUELOS CON HORARIOS UTC
-- =====================================================================================

-- VUELOS NACIONALES COLOMBIA (Noviembre 2025)
-- Horarios convertidos a UTC (Colombia es UTC-5)

INSERT INTO Vuelo (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientos) VALUES

-- =====================================================================================
-- VUELOS BOGOTÁ ↔ MEDELLÍN (2025-11-05)
-- =====================================================================================
-- Vuelos de ida Bogotá → Medellín
('VN8001', 'Bogotá', 'Medellín', '2025-11-05', '11:00:00', '2025-11-05', '12:15:00', 75, 320000.00, 'nacional', 'disponible', 
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"ocupado"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN8002', 'Bogotá', 'Medellín', '2025-11-05', '14:30:00', '2025-11-05', '15:45:00', 75, 350000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN8003', 'Bogotá', 'Medellín', '2025-11-05', '17:00:00', '2025-11-05', '18:15:00', 75, 390000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN8004', 'Bogotá', 'Medellín', '2025-11-05', '23:20:00', '2025-11-06', '00:35:00', 75, 420000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

-- Vuelos de regreso Medellín → Bogotá
('VN8101', 'Medellín', 'Bogotá', '2025-11-05', '12:30:00', '2025-11-05', '13:45:00', 75, 315000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN8102', 'Medellín', 'Bogotá', '2025-11-05', '16:15:00', '2025-11-05', '17:30:00', 75, 345000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN8103', 'Medellín', 'Bogotá', '2025-11-06', '00:45:00', '2025-11-06', '02:00:00', 75, 385000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

-- =====================================================================================
-- VUELOS BOGOTÁ ↔ CALI (2025-11-06)
-- =====================================================================================
-- Vuelos de ida Bogotá → Cali  
('VN7001', 'Bogotá', 'Cali', '2025-11-06', '11:15:00', '2025-11-06', '12:25:00', 70, 280000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN7002', 'Bogotá', 'Cali', '2025-11-06', '15:30:00', '2025-11-06', '16:40:00', 70, 310000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN7003', 'Bogotá', 'Cali', '2025-11-06', '22:10:00', '2025-11-06', '23:20:00', 70, 340000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

-- Vuelos de regreso Cali → Bogotá
('VN7101', 'Cali', 'Bogotá', '2025-11-06', '13:00:00', '2025-11-06', '14:10:00', 70, 275000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN7102', 'Cali', 'Bogotá', '2025-11-06', '17:20:00', '2025-11-06', '18:30:00', 70, 305000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

-- =====================================================================================
-- VUELOS BOGOTÁ ↔ CARTAGENA (2025-11-07)
-- =====================================================================================
-- Vuelos de ida Bogotá → Cartagena
('VN6001', 'Bogotá', 'Cartagena', '2025-11-07', '11:45:00', '2025-11-07', '13:20:00', 95, 450000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN6002', 'Bogotá', 'Cartagena', '2025-11-07', '16:30:00', '2025-11-07', '18:05:00', 95, 490000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

-- Vuelos de regreso Cartagena → Bogotá
('VN6101', 'Cartagena', 'Bogotá', '2025-11-07', '14:15:00', '2025-11-07', '15:50:00', 95, 440000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN6102', 'Cartagena', 'Bogotá', '2025-11-07', '19:00:00', '2025-11-07', '20:35:00', 95, 480000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

-- =====================================================================================
-- VUELOS INTERNACIONALES (2025-11-08 y 2025-11-09)
-- =====================================================================================

-- VUELOS BOGOTÁ ↔ MADRID (2025-11-08)
-- Vuelos de ida Bogotá → Madrid (UTC-5 a UTC+1, cruzando el Atlántico)
('VI5001', 'Bogotá', 'Madrid', '2025-11-08', '07:00:00', '2025-11-09', '05:30:00', 630, 2800000.00, 'internacional', 'disponible',
 '[{"nombre":"1A","estado":"disponible"},{"nombre":"1B","estado":"disponible"},{"nombre":"1C","estado":"disponible"},{"nombre":"1D","estado":"disponible"},{"nombre":"1E","estado":"disponible"},{"nombre":"1F","estado":"disponible"},{"nombre":"2A","estado":"disponible"},{"nombre":"2B","estado":"disponible"},{"nombre":"2C","estado":"disponible"},{"nombre":"2D","estado":"disponible"},{"nombre":"2E","estado":"disponible"},{"nombre":"2F","estado":"disponible"},{"nombre":"3A","estado":"disponible"},{"nombre":"3B","estado":"disponible"},{"nombre":"3C","estado":"disponible"},{"nombre":"3D","estado":"disponible"},{"nombre":"3E","estado":"disponible"},{"nombre":"3F","estado":"disponible"},{"nombre":"4A","estado":"disponible"},{"nombre":"4B","estado":"disponible"},{"nombre":"4C","estado":"disponible"},{"nombre":"4D","estado":"disponible"},{"nombre":"4E","estado":"disponible"},{"nombre":"4F","estado":"disponible"}]'),

('VI5002', 'Bogotá', 'Madrid', '2025-11-08', '23:15:00', '2025-11-09', '21:45:00', 630, 3200000.00, 'internacional', 'disponible',
 '[{"nombre":"1A","estado":"disponible"},{"nombre":"1B","estado":"disponible"},{"nombre":"1C","estado":"disponible"},{"nombre":"1D","estado":"disponible"},{"nombre":"1E","estado":"disponible"},{"nombre":"1F","estado":"disponible"},{"nombre":"2A","estado":"disponible"},{"nombre":"2B","estado":"disponible"},{"nombre":"2C","estado":"disponible"},{"nombre":"2D","estado":"disponible"},{"nombre":"2E","estado":"disponible"},{"nombre":"2F","estado":"disponible"},{"nombre":"3A","estado":"disponible"},{"nombre":"3B","estado":"disponible"},{"nombre":"3C","estado":"disponible"},{"nombre":"3D","estado":"disponible"},{"nombre":"3E","estado":"disponible"},{"nombre":"3F","estado":"disponible"},{"nombre":"4A","estado":"disponible"},{"nombre":"4B","estado":"disponible"},{"nombre":"4C","estado":"disponible"},{"nombre":"4D","estado":"disponible"},{"nombre":"4E","estado":"disponible"},{"nombre":"4F","estado":"disponible"}]'),

-- Vuelos de regreso Madrid → Bogotá (2025-11-09)
('VI5101', 'Madrid', 'Bogotá', '2025-11-09', '10:00:00', '2025-11-09', '19:00:00', 660, 2900000.00, 'internacional', 'disponible',
 '[{"nombre":"1A","estado":"disponible"},{"nombre":"1B","estado":"disponible"},{"nombre":"1C","estado":"disponible"},{"nombre":"1D","estado":"disponible"},{"nombre":"1E","estado":"disponible"},{"nombre":"1F","estado":"disponible"},{"nombre":"2A","estado":"disponible"},{"nombre":"2B","estado":"disponible"},{"nombre":"2C","estado":"disponible"},{"nombre":"2D","estado":"disponible"},{"nombre":"2E","estado":"disponible"},{"nombre":"2F","estado":"disponible"},{"nombre":"3A","estado":"disponible"},{"nombre":"3B","estado":"disponible"},{"nombre":"3C","estado":"disponible"},{"nombre":"3D","estado":"disponible"},{"nombre":"3E","estado":"disponible"},{"nombre":"3F","estado":"disponible"},{"nombre":"4A","estado":"disponible"},{"nombre":"4B","estado":"disponible"},{"nombre":"4C","estado":"disponible"},{"nombre":"4D","estado":"disponible"},{"nombre":"4E","estado":"disponible"},{"nombre":"4F","estado":"disponible"}]'),

('VI5102', 'Madrid', 'Bogotá', '2025-11-09', '22:30:00', '2025-11-10', '07:30:00', 660, 3300000.00, 'internacional', 'disponible',
 '[{"nombre":"1A","estado":"disponible"},{"nombre":"1B","estado":"disponible"},{"nombre":"1C","estado":"disponible"},{"nombre":"1D","estado":"disponible"},{"nombre":"1E","estado":"disponible"},{"nombre":"1F","estado":"disponible"},{"nombre":"2A","estado":"disponible"},{"nombre":"2B","estado":"disponible"},{"nombre":"2C","estado":"disponible"},{"nombre":"2D","estado":"disponible"},{"nombre":"2E","estado":"disponible"},{"nombre":"2F","estado":"disponible"},{"nombre":"3A","estado":"disponible"},{"nombre":"3B","estado":"disponible"},{"nombre":"3C","estado":"disponible"},{"nombre":"3D","estado":"disponible"},{"nombre":"3E","estado":"disponible"},{"nombre":"3F","estado":"disponible"},{"nombre":"4A","estado":"disponible"},{"nombre":"4B","estado":"disponible"},{"nombre":"4C","estado":"disponible"},{"nombre":"4D","estado":"disponible"},{"nombre":"4E","estado":"disponible"},{"nombre":"4F","estado":"disponible"}]'),

-- VUELOS MEDELLÍN ↔ PARÍS (2025-11-10)
-- Vuelos de ida Medellín → París
('VI4001', 'Medellín', 'París', '2025-11-10', '08:45:00', '2025-11-11', '08:15:00', 690, 3500000.00, 'internacional', 'disponible',
 '[{"nombre":"1A","estado":"disponible"},{"nombre":"1B","estado":"disponible"},{"nombre":"1C","estado":"disponible"},{"nombre":"1D","estado":"disponible"},{"nombre":"1E","estado":"disponible"},{"nombre":"1F","estado":"disponible"},{"nombre":"2A","estado":"disponible"},{"nombre":"2B","estado":"disponible"},{"nombre":"2C","estado":"disponible"},{"nombre":"2D","estado":"disponible"},{"nombre":"2E","estado":"disponible"},{"nombre":"2F","estado":"disponible"},{"nombre":"3A","estado":"ocupado"},{"nombre":"3B","estado":"disponible"},{"nombre":"3C","estado":"disponible"},{"nombre":"3D","estado":"disponible"},{"nombre":"3E","estado":"disponible"},{"nombre":"3F","estado":"disponible"},{"nombre":"4A","estado":"disponible"},{"nombre":"4B","estado":"disponible"},{"nombre":"4C","estado":"disponible"},{"nombre":"4D","estado":"disponible"},{"nombre":"4E","estado":"disponible"},{"nombre":"4F","estado":"disponible"}]'),

-- Vuelos de regreso París → Medellín (2025-11-11)
('VI4101', 'París', 'Medellín', '2025-11-11', '14:20:00', '2025-11-11', '23:50:00', 690, 3600000.00, 'internacional', 'disponible',
 '[{"nombre":"1A","estado":"disponible"},{"nombre":"1B","estado":"disponible"},{"nombre":"1C","estado":"disponible"},{"nombre":"1D","estado":"disponible"},{"nombre":"1E","estado":"disponible"},{"nombre":"1F","estado":"disponible"},{"nombre":"2A","estado":"disponible"},{"nombre":"2B","estado":"disponible"},{"nombre":"2C","estado":"disponible"},{"nombre":"2D","estado":"disponible"},{"nombre":"2E","estado":"disponible"},{"nombre":"2F","estado":"disponible"},{"nombre":"3A","estado":"disponible"},{"nombre":"3B","estado":"disponible"},{"nombre":"3C","estado":"disponible"},{"nombre":"3D","estado":"disponible"},{"nombre":"3E","estado":"disponible"},{"nombre":"3F","estado":"disponible"},{"nombre":"4A","estado":"disponible"},{"nombre":"4B","estado":"disponible"},{"nombre":"4C","estado":"disponible"},{"nombre":"4D","estado":"disponible"},{"nombre":"4E","estado":"disponible"},{"nombre":"4F","estado":"disponible"}]'),

-- VUELOS CALI ↔ NUEVA YORK (2025-11-11)
-- Vuelos de ida Cali → Nueva York
('VI3001', 'Cali', 'Nueva York', '2025-11-11', '11:30:00', '2025-11-12', '04:45:00', 555, 4200000.00, 'internacional', 'disponible',
 '[{"nombre":"1A","estado":"disponible"},{"nombre":"1B","estado":"disponible"},{"nombre":"1C","estado":"disponible"},{"nombre":"1D","estado":"disponible"},{"nombre":"1E","estado":"disponible"},{"nombre":"1F","estado":"disponible"},{"nombre":"2A","estado":"disponible"},{"nombre":"2B","estado":"disponible"},{"nombre":"2C","estado":"disponible"},{"nombre":"2D","estado":"disponible"},{"nombre":"2E","estado":"disponible"},{"nombre":"2F","estado":"disponible"},{"nombre":"3A","estado":"disponible"},{"nombre":"3B","estado":"disponible"},{"nombre":"3C","estado":"disponible"},{"nombre":"3D","estado":"disponible"},{"nombre":"3E","estado":"disponible"},{"nombre":"3F","estado":"disponible"},{"nombre":"4A","estado":"disponible"},{"nombre":"4B","estado":"disponible"},{"nombre":"4C","estado":"disponible"},{"nombre":"4D","estado":"disponible"},{"nombre":"4E","estado":"disponible"},{"nombre":"4F","estado":"disponible"}]'),

-- Vuelos de regreso Nueva York → Cali (2025-11-12)
('VI3101', 'Nueva York', 'Cali', '2025-11-12', '15:15:00', '2025-11-13', '01:30:00', 555, 4100000.00, 'internacional', 'disponible',
 '[{"nombre":"1A","estado":"disponible"},{"nombre":"1B","estado":"disponible"},{"nombre":"1C","estado":"disponible"},{"nombre":"1D","estado":"disponible"},{"nombre":"1E","estado":"disponible"},{"nombre":"1F","estado":"disponible"},{"nombre":"2A","estado":"disponible"},{"nombre":"2B","estado":"disponible"},{"nombre":"2C","estado":"disponible"},{"nombre":"2D","estado":"disponible"},{"nombre":"2E","estado":"disponible"},{"nombre":"2F","estado":"disponible"},{"nombre":"3A","estado":"disponible"},{"nombre":"3B","estado":"disponible"},{"nombre":"3C","estado":"disponible"},{"nombre":"3D","estado":"disponible"},{"nombre":"3E","estado":"disponible"},{"nombre":"3F","estado":"disponible"},{"nombre":"4A","estado":"disponible"},{"nombre":"4B","estado":"disponible"},{"nombre":"4C","estado":"disponible"},{"nombre":"4D","estado":"disponible"},{"nombre":"4E","estado":"disponible"},{"nombre":"4F","estado":"disponible"}]'),

-- =====================================================================================
-- VUELOS ADICIONALES PARA OTROS DÍAS (2025-11-12 a 2025-11-15)
-- =====================================================================================

-- Vuelos domésticos adicionales para el fin de semana
('VN9001', 'Bogotá', 'Barranquilla', '2025-11-12', '12:00:00', '2025-11-12', '13:50:00', 110, 420000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN9101', 'Barranquilla', 'Bogotá', '2025-11-12', '15:30:00', '2025-11-12', '17:20:00', 110, 410000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN1001', 'Medellín', 'Cali', '2025-11-13', '13:45:00', '2025-11-13', '14:30:00', 45, 180000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

('VN1101', 'Cali', 'Medellín', '2025-11-13', '16:00:00', '2025-11-13', '16:45:00', 45, 175000.00, 'nacional', 'disponible',
 '[{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"}]'),

-- Vuelos internacionales adicionales
('VI2001', 'Bogotá', 'Londres', '2025-11-14', '09:30:00', '2025-11-15', '06:45:00', 675, 3800000.00, 'internacional', 'disponible',
 '[{"nombre":"1A","estado":"disponible"},{"nombre":"1B","estado":"disponible"},{"nombre":"1C","estado":"disponible"},{"nombre":"1D","estado":"disponible"},{"nombre":"1E","estado":"disponible"},{"nombre":"1F","estado":"disponible"},{"nombre":"2A","estado":"disponible"},{"nombre":"2B","estado":"disponible"},{"nombre":"2C","estado":"disponible"},{"nombre":"2D","estado":"disponible"},{"nombre":"2E","estado":"disponible"},{"nombre":"2F","estado":"disponible"},{"nombre":"3A","estado":"disponible"},{"nombre":"3B","estado":"disponible"},{"nombre":"3C","estado":"disponible"},{"nombre":"3D","estado":"disponible"},{"nombre":"3E","estado":"disponible"},{"nombre":"3F","estado":"disponible"},{"nombre":"4A","estado":"disponible"},{"nombre":"4B","estado":"disponible"},{"nombre":"4C","estado":"disponible"},{"nombre":"4D","estado":"disponible"},{"nombre":"4E","estado":"disponible"},{"nombre":"4F","estado":"disponible"}]'),

('VI2101', 'Londres', 'Bogotá', '2025-11-15', '16:20:00', '2025-11-16', '01:35:00', 675, 3900000.00, 'internacional', 'disponible',
 '[{"nombre":"1A","estado":"disponible"},{"nombre":"1B","estado":"disponible"},{"nombre":"1C","estado":"disponible"},{"nombre":"1D","estado":"disponible"},{"nombre":"1E","estado":"disponible"},{"nombre":"1F","estado":"disponible"},{"nombre":"2A","estado":"disponible"},{"nombre":"2B","estado":"disponible"},{"nombre":"2C","estado":"disponible"},{"nombre":"2D","estado":"disponible"},{"nombre":"2E","estado":"disponible"},{"nombre":"2F","estado":"disponible"},{"nombre":"3A","estado":"disponible"},{"nombre":"3B","estado":"disponible"},{"nombre":"3C","estado":"disponible"},{"nombre":"3D","estado":"disponible"},{"nombre":"3E","estado":"disponible"},{"nombre":"3F","estado":"disponible"},{"nombre":"4A","estado":"disponible"},{"nombre":"4B","estado":"disponible"},{"nombre":"4C","estado":"disponible"},{"nombre":"4D","estado":"disponible"},{"nombre":"4E","estado":"disponible"},{"nombre":"4F","estado":"disponible"}]');

-- =====================================================================================
-- VERIFICACIÓN Y ESTADÍSTICAS
-- =====================================================================================

-- Mostrar estadísticas de vuelos insertados
SELECT 
    'VUELOS CREADOS EXITOSAMENTE' as status,
    COUNT(*) as total_vuelos,
    SUM(CASE WHEN tipo = 'nacional' THEN 1 ELSE 0 END) as vuelos_nacionales,
    SUM(CASE WHEN tipo = 'internacional' THEN 1 ELSE 0 END) as vuelos_internacionales,
    MIN(fechaSalida) as primera_fecha,
    MAX(fechaLlegada) as ultima_fecha
FROM Vuelo;

-- Mostrar algunos ejemplos de vuelos por tipo
SELECT 
    'EJEMPLOS DE VUELOS NACIONALES' as categoria,
    codigoVuelo, 
    origen, 
    destino, 
    fechaSalida, 
    horaSalida,
    fechaLlegada,
    horaLlegada,
    duracion,
    costo,
    tipo
FROM Vuelo 
WHERE tipo = 'nacional' 
ORDER BY fechaSalida, horaSalida 
LIMIT 5;

SELECT 
    'EJEMPLOS DE VUELOS INTERNACIONALES' as categoria,
    codigoVuelo, 
    origen, 
    destino, 
    fechaSalida, 
    horaSalida,
    fechaLlegada,
    horaLlegada,
    duracion,
    costo,
    tipo
FROM Vuelo 
WHERE tipo = 'internacional' 
ORDER BY fechaSalida, horaSalida 
LIMIT 5;

-- Mensaje de finalización
SELECT 
    '✅ POBLACIÓN DE VUELOS COMPLETADA' as mensaje,
    'Todos los horarios están en UTC universal' as nota_importante,
    'Los asientos están incluidos en formato JSON' as nota_asientos,
    'Duraciones realistas menores a 10 días' as nota_duracion;