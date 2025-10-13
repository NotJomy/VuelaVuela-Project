-- =====================================================================================
-- SCRIPT DE INSERCIÓN DE VUELOS DE PR-- ACTUALIZAR ASIENTOS DISPONIBLES PARA SIMULAR VENTAS
-- =====================================================================================

-- Algunos vuelos con pocos asientos (alta demanda)
UPDATE Vuelo SET asientosDisponibles = 15 WHERE codigoVuelo IN ('AV8001', 'LA2201', 'AV9001');

-- Algunos vuelos con disponibilidad media  
UPDATE Vuelo SET asientosDisponibles = 45 WHERE codigoVuelo IN ('VV3401', 'AV7002', 'LA2501');

-- Algunos vuelos con alta disponibilidad
UPDATE Vuelo SET asientosDisponibles = 150 WHERE codigoVuelo IN ('VV3301', 'AV6001', 'CM501');

-- Simular algunos vuelos cancelados para pruebas
UPDATE Vuelo SET estado = 'cancelado' WHERE codigoVuelo IN ('LA2110', 'AV9010');

-- Simular algunos vuelos realizados (históricos)
UPDATE Vuelo SET estado = 'realizado' WHERE fechaSalida < '2025-10-10';stema: VuelaVuela Project
-- Fecha: Octubre 2025
-- Descripción: Inserta vuelos de prueba realistas para Colombia
-- =====================================================================================

-- Nota: Asegúrate de que la tabla Vuelo tenga la estructura correcta antes de ejecutar

-- Estructura real de la tabla Vuelo:
/*
CREATE TABLE Vuelo (
  idVuelo SERIAL PRIMARY KEY,
  codigoVuelo VARCHAR(10) UNIQUE NOT NULL,
  origen VARCHAR(100) NOT NULL,
  destino VARCHAR(100) NOT NULL,
  fechaSalida DATE NOT NULL,
  horaSalida TIME NOT NULL,
  fechaLlegada DATE NOT NULL,
  horaLlegada TIME NOT NULL,
  duracion INTEGER NOT NULL, -- en minutos
  costo DECIMAL(10,2) NOT NULL,
  tipo VARCHAR(20) CHECK (tipo IN ('nacional', 'internacional')) DEFAULT 'nacional',
  estado VARCHAR(20) CHECK (estado IN ('disponible', 'cancelado', 'realizado', 'completado')) DEFAULT 'disponible',
  asientosTotales INTEGER NOT NULL,
  asientosDisponibles INTEGER NOT NULL,
  aerolinea VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
*/

-- =====================================================================================
-- VUELOS NACIONALES COLOMBIA - OCTUBRE 2025
-- =====================================================================================

-- =====================================================================================
-- VUELOS NACIONALES COLOMBIA - INSERCIÓN MASIVA
-- =====================================================================================
INSERT INTO Vuelo (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosTotales, asientosDisponibles, aerolinea) VALUES
-- Rutas Bogotá - Medellín
('AV8001', 'Bogotá', 'Medellín', '2025-10-15', '06:00:00', '2025-10-15', '07:15:00', 75, 250000.00, 'nacional', 'disponible', 180, 156, 'Avianca'),
('AV8002', 'Bogotá', 'Medellín', '2025-10-15', '09:30:00', '2025-10-15', '10:45:00', 75, 280000.00, 'nacional', 'disponible', 180, 134, 'Avianca'),
('LA2201', 'Bogotá', 'Medellín', '2025-10-15', '12:00:00', '2025-10-15', '13:15:00', 75, 320000.00, 'nacional', 'disponible', 150, 89, 'LATAM'),
('VV3401', 'Bogotá', 'Medellín', '2025-10-15', '15:45:00', '2025-10-15', '17:00:00', 75, 290000.00, 'nacional', 'disponible', 186, 167, 'Viva Air'),
('AV8003', 'Bogotá', 'Medellín', '2025-10-15', '18:20:00', '2025-10-15', '19:35:00', 75, 310000.00, 'nacional', 'disponible', 180, 142, 'Avianca'),
-- Rutas Medellín - Bogotá
('AV8101', 'Medellín', 'Bogotá', '2025-10-15', '07:30:00', '2025-10-15', '08:45:00', 75, 245000.00, 'nacional', 'disponible', 180, 123, 'Avianca'),
('LA2301', 'Medellín', 'Bogotá', '2025-10-15', '11:15:00', '2025-10-15', '12:30:00', 75, 315000.00, 'nacional', 'disponible', 150, 98, 'LATAM'),
('VV3501', 'Medellín', 'Bogotá', '2025-10-15', '14:00:00', '2025-10-15', '15:15:00', 75, 275000.00, 'nacional', 'disponible', 186, 152, 'Viva Air'),
('AV8102', 'Medellín', 'Bogotá', '2025-10-15', '19:45:00', '2025-10-15', '21:00:00', 75, 295000.00, 'nacional', 'disponible', 180, 165, 'Avianca'),
-- Rutas Bogotá - Cali
('AV7001', 'Bogotá', 'Cali', '2025-10-16', '06:15:00', '2025-10-16', '07:25:00', 70, 230000.00, 'nacional', 'disponible', 180, 178, 'Avianca'),
('LA2101', 'Bogotá', 'Cali', '2025-10-16', '10:30:00', '2025-10-16', '11:40:00', 70, 340000.00, 'nacional', 'disponible', 150, 76, 'LATAM'),
('VV3301', 'Bogotá', 'Cali', '2025-10-16', '13:45:00', '2025-10-16', '14:55:00', 70, 265000.00, 'nacional', 'disponible', 186, 143, 'Viva Air'),
('AV7002', 'Bogotá', 'Cali', '2025-10-16', '17:10:00', '2025-10-16', '18:20:00', 70, 285000.00, 'nacional', 'disponible', 180, 159, 'Avianca'),
-- Rutas Cali - Bogotá
('AV7101', 'Cali', 'Bogotá', '2025-10-16', '08:00:00', '2025-10-16', '09:10:00', 70, 235000.00, 'nacional', 'disponible', 180, 167, 'Avianca'),
('LA2202', 'Cali', 'Bogotá', '2025-10-16', '12:20:00', '2025-10-16', '13:30:00', 70, 345000.00, 'nacional', 'disponible', 150, 87, 'LATAM'),
('VV3402', 'Cali', 'Bogotá', '2025-10-16', '16:30:00', '2025-10-16', '17:40:00', 70, 270000.00, 'nacional', 'disponible', 186, 134, 'Viva Air'),
-- Rutas Bogotá - Cartagena
('AV9001', 'Bogotá', 'Cartagena', '2025-10-17', '07:00:00', '2025-10-17', '08:20:00', 80, 380000.00, 'nacional', 'disponible', 180, 145, 'Avianca'),
('LA2501', 'Bogotá', 'Cartagena', '2025-10-17', '11:45:00', '2025-10-17', '13:05:00', 80, 520000.00, 'nacional', 'disponible', 150, 62, 'LATAM'),
('VV3801', 'Bogotá', 'Cartagena', '2025-10-17', '15:15:00', '2025-10-17', '16:35:00', 80, 420000.00, 'nacional', 'disponible', 186, 178, 'Viva Air'),
('AV9002', 'Bogotá', 'Cartagena', '2025-10-17', '19:30:00', '2025-10-17', '20:50:00', 80, 450000.00, 'nacional', 'disponible', 180, 123, 'Avianca'),
-- Rutas Cartagena - Bogotá
('AV9101', 'Cartagena', 'Bogotá', '2025-10-17', '09:40:00', '2025-10-17', '11:00:00', 80, 385000.00, 'nacional', 'disponible', 180, 156, 'Avianca'),
('LA2601', 'Cartagena', 'Bogotá', '2025-10-17', '14:25:00', '2025-10-17', '15:45:00', 80, 525000.00, 'nacional', 'disponible', 150, 71, 'LATAM'),
('VV3901', 'Cartagena', 'Bogotá', '2025-10-17', '18:00:00', '2025-10-17', '19:20:00', 80, 425000.00, 'nacional', 'disponible', 186, 189, 'Viva Air'),
-- Rutas Medellín - Cali
('AV6001', 'Medellín', 'Cali', '2025-10-18', '06:45:00', '2025-10-18', '07:50:00', 65, 290000.00, 'nacional', 'disponible', 180, 167, 'Avianca'),
('LA2401', 'Medellín', 'Cali', '2025-10-18', '13:00:00', '2025-10-18', '14:05:00', 65, 395000.00, 'nacional', 'disponible', 150, 89, 'LATAM'),
('VV3601', 'Medellín', 'Cali', '2025-10-18', '16:45:00', '2025-10-18', '17:50:00', 65, 325000.00, 'nacional', 'disponible', 186, 145, 'Viva Air'),
-- Rutas Cali - Medellín
('AV6101', 'Cali', 'Medellín', '2025-10-18', '09:15:00', '2025-10-18', '10:20:00', 65, 295000.00, 'nacional', 'disponible', 180, 134, 'Avianca'),
('LA2502', 'Cali', 'Medellín', '2025-10-18', '15:30:00', '2025-10-18', '16:35:00', 65, 400000.00, 'nacional', 'disponible', 150, 76, 'LATAM'),
-- Rutas Bogotá - Barranquilla
('AV5001', 'Bogotá', 'Barranquilla', '2025-10-19', '08:30:00', '2025-10-19', '09:50:00', 80, 360000.00, 'nacional', 'disponible', 180, 189, 'Avianca'),
('LA2701', 'Bogotá', 'Barranquilla', '2025-10-19', '14:15:00', '2025-10-19', '15:35:00', 80, 480000.00, 'nacional', 'disponible', 150, 98, 'LATAM'),
('VV4001', 'Bogotá', 'Barranquilla', '2025-10-19', '18:45:00', '2025-10-19', '20:05:00', 80, 395000.00, 'nacional', 'disponible', 186, 167, 'Viva Air'),
-- Rutas Barranquilla - Bogotá
('AV5101', 'Barranquilla', 'Bogotá', '2025-10-19', '11:20:00', '2025-10-19', '12:40:00', 80, 365000.00, 'nacional', 'disponible', 180, 178, 'Avianca'),
('LA2801', 'Barranquilla', 'Bogotá', '2025-10-19', '16:50:00', '2025-10-19', '18:10:00', 80, 485000.00, 'nacional', 'disponible', 150, 87, 'LATAM'),
-- Vuelos Premium y de Larga Distancia Nacional
('AV1001', 'Bogotá', 'San Andrés', '2025-10-20', '09:00:00', '2025-10-20', '11:15:00', 135, 850000.00, 'nacional', 'disponible', 150, 123, 'Avianca'),
('LA3001', 'Bogotá', 'San Andrés', '2025-10-20', '15:30:00', '2025-10-20', '17:45:00', 135, 1200000.00, 'nacional', 'disponible', 120, 54, 'LATAM'),
('AV1101', 'San Andrés', 'Bogotá', '2025-10-20', '13:00:00', '2025-10-20', '15:15:00', 135, 870000.00, 'nacional', 'disponible', 150, 145, 'Avianca'),
-- VUELOS DE REGRESO PARA COMPLETAR BÚSQUEDAS (16/10/2025)
-- Rutas Medellín - Bogotá (16 de octubre - fecha de regreso común)
('AV8110', 'Medellín', 'Bogotá', '2025-10-16', '08:00:00', '2025-10-16', '09:15:00', 75, 250000.00, 'nacional', 'disponible', 180, 145, 'Avianca'),
('AV8111', 'Medellín', 'Bogotá', '2025-10-16', '12:30:00', '2025-10-16', '13:45:00', 75, 280000.00, 'nacional', 'disponible', 180, 167, 'Avianca'),
('LA2310', 'Medellín', 'Bogotá', '2025-10-16', '15:45:00', '2025-10-16', '17:00:00', 75, 320000.00, 'nacional', 'disponible', 150, 123, 'LATAM'),
('VV3510', 'Medellín', 'Bogotá', '2025-10-16', '18:15:00', '2025-10-16', '19:30:00', 75, 290000.00, 'nacional', 'disponible', 186, 189, 'Viva Air'),
('AV8112', 'Medellín', 'Bogotá', '2025-10-16', '20:45:00', '2025-10-16', '22:00:00', 75, 310000.00, 'nacional', 'disponible', 180, 156, 'Avianca'),

-- Rutas Cali - Bogotá (17 de octubre)
('AV7110', 'Cali', 'Bogotá', '2025-10-17', '07:30:00', '2025-10-17', '08:40:00', 70, 235000.00, 'nacional', 'disponible', 180, 178, 'Avianca'),
('LA2211', 'Cali', 'Bogotá', '2025-10-17', '11:15:00', '2025-10-17', '12:25:00', 70, 345000.00, 'nacional', 'disponible', 150, 98, 'LATAM'),
('VV3411', 'Cali', 'Bogotá', '2025-10-17', '14:45:00', '2025-10-17', '15:55:00', 70, 270000.00, 'nacional', 'disponible', 186, 167, 'Viva Air'),
('AV7111', 'Cali', 'Bogotá', '2025-10-17', '19:20:00', '2025-10-17', '20:30:00', 70, 285000.00, 'nacional', 'disponible', 180, 145, 'Avianca'),

-- Rutas Cartagena - Bogotá (18 de octubre)
('AV9110', 'Cartagena', 'Bogotá', '2025-10-18', '06:45:00', '2025-10-18', '08:05:00', 80, 385000.00, 'nacional', 'disponible', 180, 134, 'Avianca'),
('LA2610', 'Cartagena', 'Bogotá', '2025-10-18', '10:30:00', '2025-10-18', '11:50:00', 80, 525000.00, 'nacional', 'disponible', 150, 87, 'LATAM'),
('VV3910', 'Cartagena', 'Bogotá', '2025-10-18', '16:15:00', '2025-10-18', '17:35:00', 80, 425000.00, 'nacional', 'disponible', 186, 189, 'Viva Air'),
('AV9111', 'Cartagena', 'Bogotá', '2025-10-18', '21:00:00', '2025-10-18', '22:20:00', 80, 450000.00, 'nacional', 'disponible', 180, 156, 'Avianca'),

-- Vuelos para el fin de semana (precios más altos)
('AV8010', 'Bogotá', 'Medellín', '2025-10-25', '07:15:00', '2025-10-25', '08:30:00', 75, 350000.00, 'nacional', 'disponible', 180, 67, 'Avianca'),
('LA2210', 'Bogotá', 'Medellín', '2025-10-25', '13:45:00', '2025-10-25', '15:00:00', 75, 450000.00, 'nacional', 'disponible', 150, 34, 'LATAM'),
('VV3410', 'Bogotá', 'Medellín', '2025-10-25', '17:30:00', '2025-10-25', '18:45:00', 75, 380000.00, 'nacional', 'disponible', 186, 89, 'Viva Air'),
-- Vuelos de temporada alta
('AV7010', 'Bogotá', 'Cali', '2025-12-15', '06:00:00', '2025-12-15', '07:10:00', 70, 420000.00, 'nacional', 'disponible', 180, 45, 'Avianca'),
('LA2110', 'Bogotá', 'Cali', '2025-12-15', '10:30:00', '2025-12-15', '11:40:00', 70, 580000.00, 'nacional', 'disponible', 150, 23, 'LATAM'),
('AV9010', 'Bogotá', 'Cartagena', '2025-12-20', '08:15:00', '2025-12-20', '09:35:00', 80, 650000.00, 'nacional', 'disponible', 180, 12, 'Avianca'),
('LA2510', 'Bogotá', 'Cartagena', '2025-12-20', '14:00:00', '2025-12-20', '15:20:00', 80, 890000.00, 'nacional', 'disponible', 150, 8, 'LATAM');

-- =====================================================================================
-- VUELOS INTERNACIONALES DESDE COLOMBIA
-- =====================================================================================

-- Rutas a Miami
INSERT INTO Vuelo (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosTotales, asientosDisponibles, aerolinea) VALUES
('AV101', 'Bogotá', 'Miami', '2025-10-22', '23:45:00', '2025-10-23', '05:30:00', 345, 1850000.00, 'internacional', 'disponible', 300, 234, 'Avianca'),
('LA401', 'Bogotá', 'Miami', '2025-10-22', '22:30:00', '2025-10-23', '04:15:00', 345, 2200000.00, 'internacional', 'disponible', 250, 178, 'LATAM'),
('AA801', 'Bogotá', 'Miami', '2025-10-22', '21:15:00', '2025-10-23', '03:00:00', 345, 1950000.00, 'internacional', 'disponible', 280, 267, 'American Airlines'),

-- Rutas a Madrid
('IB201', 'Bogotá', 'Madrid', '2025-10-24', '22:00:00', '2025-10-25', '14:30:00', 510, 3200000.00, 'internacional', 'disponible', 350, 289, 'Iberia'),
('AV301', 'Bogotá', 'Madrid', '2025-10-24', '23:30:00', '2025-10-25', '16:00:00', 510, 3850000.00, 'internacional', 'disponible', 300, 198, 'Avianca'),

-- Rutas a Panamá
('CM501', 'Bogotá', 'Ciudad de Panamá', '2025-10-21', '16:45:00', '2025-10-21', '18:15:00', 150, 680000.00, 'internacional', 'disponible', 180, 156, 'Copa Airlines'),
('AV601', 'Bogotá', 'Ciudad de Panamá', '2025-10-21', '19:20:00', '2025-10-21', '20:50:00', 150, 750000.00, 'internacional', 'disponible', 180, 123, 'Avianca'),

-- Rutas a Quito
('LA701', 'Bogotá', 'Quito', '2025-10-23', '14:30:00', '2025-10-23', '16:15:00', 105, 520000.00, 'internacional', 'disponible', 150, 134, 'LATAM'),
('AV801', 'Bogotá', 'Quito', '2025-10-23', '18:00:00', '2025-10-23', '19:45:00', 105, 580000.00, 'internacional', 'disponible', 150, 167, 'Avianca');

-- =====================================================================================
-- ACTUALIZAR ASIENTOS DISPONIBLES PARA SIMULAR VENTAS
-- =====================================================================================

-- Algunos vuelos con pocos asientos (alta demanda)
UPDATE Vuelo SET asientosDisponibles = 15 WHERE codigoVuelo IN ('AV8001', 'LA2201', 'AV9001');

-- Algunos vuelos con disponibilidad media
UPDATE Vuelo SET asientosDisponibles = 45 WHERE codigoVuelo IN ('VV3401', 'AV7002', 'LA2501');

-- Algunos vuelos con alta disponibilidad
UPDATE Vuelo SET asientosDisponibles = 150 WHERE codigoVuelo IN ('VV3301', 'AV6001', 'CM501');

-- =====================================================================================
-- VERIFICACIÓN DE DATOS INSERTADOS
-- =====================================================================================

-- Contar vuelos por aerolínea
-- SELECT aerolinea, COUNT(*) as total_vuelos FROM Vuelo GROUP BY aerolinea ORDER BY total_vuelos DESC;

-- Contar vuelos por tipo
-- SELECT tipo, COUNT(*) as total_vuelos FROM Vuelo GROUP BY tipo;

-- Contar vuelos por estado
-- SELECT estado, COUNT(*) as total_vuelos FROM Vuelo GROUP BY estado;

-- Contar vuelos por ruta popular
-- SELECT CONCAT(origen, ' - ', destino) as ruta, COUNT(*) as vuelos FROM Vuelo GROUP BY origen, destino ORDER BY vuelos DESC LIMIT 10;

-- Verificar rangos de precios por tipo
-- SELECT tipo, MIN(costo) as precio_minimo, MAX(costo) as precio_maximo, AVG(costo) as precio_promedio FROM Vuelo GROUP BY tipo;

-- Ver vuelos por fecha
-- SELECT fechaSalida, COUNT(*) as vuelos FROM Vuelo GROUP BY fechaSalida ORDER BY fechaSalida;

-- Ver duración promedio por ruta
-- SELECT CONCAT(origen, ' - ', destino) as ruta, AVG(duracion) as duracion_promedio_minutos FROM Vuelo GROUP BY origen, destino ORDER BY duracion_promedio_minutos DESC;

-- Verificar disponibilidad de asientos
-- SELECT estado, SUM(asientosDisponibles) as asientos_disponibles, SUM(asientosTotales) as asientos_totales FROM Vuelo GROUP BY estado;

COMMIT;

-- =====================================================================================
-- NOTAS IMPORTANTES:
-- 
-- 1. Los precios están en pesos colombianos (COP)
-- 2. Las fechas están configuradas para octubre-diciembre 2025
-- 3. Los códigos de vuelo siguen el formato real de aerolíneas (máximo 10 caracteres)
-- 4. Los asientos disponibles simulan diferentes niveles de ocupación
-- 5. Se incluyen vuelos nacionales e internacionales (campo 'tipo')
-- 6. Los horarios son realistas para cada ruta
-- 7. Duración en minutos (INTEGER): 65-135 min nacionales, 105-510 min internacionales
-- 8. Estados: disponible, cancelado, realizado, completado
-- 9. Algunos vuelos tienen estados especiales para pruebas
-- 10. Precios varían según temporada y destino
-- =====================================================================================