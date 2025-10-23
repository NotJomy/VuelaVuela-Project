-- =====================================================================================
-- SCRIPT COMPLEMENTARIO: Asientos para vuelos internacionales (250 asientos)
-- Ejecutar DESPUÉS del script principal
-- =====================================================================================

-- VUELOS INTERNACIONALES (250 asientos - 42 filas aprox)
UPDATE Vuelo 
SET asientos = '[
{"nombre":"A1","estado":"disponible"},{"nombre":"B1","estado":"disponible"},{"nombre":"C1","estado":"disponible"},{"nombre":"D1","estado":"disponible"},{"nombre":"E1","estado":"disponible"},{"nombre":"F1","estado":"disponible"},
{"nombre":"A2","estado":"disponible"},{"nombre":"B2","estado":"disponible"},{"nombre":"C2","estado":"disponible"},{"nombre":"D2","estado":"disponible"},{"nombre":"E2","estado":"disponible"},{"nombre":"F2","estado":"disponible"},
{"nombre":"A3","estado":"disponible"},{"nombre":"B3","estado":"disponible"},{"nombre":"C3","estado":"disponible"},{"nombre":"D3","estado":"disponible"},{"nombre":"E3","estado":"disponible"},{"nombre":"F3","estado":"disponible"},
{"nombre":"A4","estado":"disponible"},{"nombre":"B4","estado":"disponible"},{"nombre":"C4","estado":"disponible"},{"nombre":"D4","estado":"disponible"},{"nombre":"E4","estado":"disponible"},{"nombre":"F4","estado":"disponible"},
{"nombre":"A5","estado":"disponible"},{"nombre":"B5","estado":"disponible"},{"nombre":"C5","estado":"disponible"},{"nombre":"D5","estado":"disponible"},{"nombre":"E5","estado":"disponible"},{"nombre":"F5","estado":"disponible"},
{"nombre":"A6","estado":"disponible"},{"nombre":"B6","estado":"disponible"},{"nombre":"C6","estado":"disponible"},{"nombre":"D6","estado":"disponible"},{"nombre":"E6","estado":"disponible"},{"nombre":"F6","estado":"disponible"},
{"nombre":"A7","estado":"disponible"},{"nombre":"B7","estado":"disponible"},{"nombre":"C7","estado":"disponible"},{"nombre":"D7","estado":"disponible"},{"nombre":"E7","estado":"disponible"},{"nombre":"F7","estado":"disponible"},
{"nombre":"A8","estado":"disponible"},{"nombre":"B8","estado":"disponible"},{"nombre":"C8","estado":"disponible"},{"nombre":"D8","estado":"disponible"},{"nombre":"E8","estado":"disponible"},{"nombre":"F8","estado":"disponible"},
{"nombre":"A9","estado":"disponible"},{"nombre":"B9","estado":"disponible"},{"nombre":"C9","estado":"disponible"},{"nombre":"D9","estado":"disponible"},{"nombre":"E9","estado":"disponible"},{"nombre":"F9","estado":"disponible"},
{"nombre":"A10","estado":"disponible"},{"nombre":"B10","estado":"disponible"},{"nombre":"C10","estado":"disponible"},{"nombre":"D10","estado":"disponible"},{"nombre":"E10","estado":"disponible"},{"nombre":"F10","estado":"disponible"},
{"nombre":"A11","estado":"disponible"},{"nombre":"B11","estado":"disponible"},{"nombre":"C11","estado":"disponible"},{"nombre":"D11","estado":"disponible"},{"nombre":"E11","estado":"disponible"},{"nombre":"F11","estado":"disponible"},
{"nombre":"A12","estado":"disponible"},{"nombre":"B12","estado":"disponible"},{"nombre":"C12","estado":"disponible"},{"nombre":"D12","estado":"disponible"},{"nombre":"E12","estado":"disponible"},{"nombre":"F12","estado":"disponible"},
{"nombre":"A13","estado":"disponible"},{"nombre":"B13","estado":"disponible"},{"nombre":"C13","estado":"disponible"},{"nombre":"D13","estado":"disponible"},{"nombre":"E13","estado":"disponible"},{"nombre":"F13","estado":"disponible"},
{"nombre":"A14","estado":"disponible"},{"nombre":"B14","estado":"disponible"},{"nombre":"C14","estado":"disponible"},{"nombre":"D14","estado":"disponible"},{"nombre":"E14","estado":"disponible"},{"nombre":"F14","estado":"disponible"},
{"nombre":"A15","estado":"disponible"},{"nombre":"B15","estado":"disponible"},{"nombre":"C15","estado":"disponible"},{"nombre":"D15","estado":"disponible"},{"nombre":"E15","estado":"disponible"},{"nombre":"F15","estado":"disponible"},
{"nombre":"A16","estado":"disponible"},{"nombre":"B16","estado":"disponible"},{"nombre":"C16","estado":"disponible"},{"nombre":"D16","estado":"disponible"},{"nombre":"E16","estado":"disponible"},{"nombre":"F16","estado":"disponible"},
{"nombre":"A17","estado":"disponible"},{"nombre":"B17","estado":"disponible"},{"nombre":"C17","estado":"disponible"},{"nombre":"D17","estado":"disponible"},{"nombre":"E17","estado":"disponible"},{"nombre":"F17","estado":"disponible"},
{"nombre":"A18","estado":"disponible"},{"nombre":"B18","estado":"disponible"},{"nombre":"C18","estado":"disponible"},{"nombre":"D18","estado":"disponible"},{"nombre":"E18","estado":"disponible"},{"nombre":"F18","estado":"disponible"},
{"nombre":"A19","estado":"disponible"},{"nombre":"B19","estado":"disponible"},{"nombre":"C19","estado":"disponible"},{"nombre":"D19","estado":"disponible"},{"nombre":"E19","estado":"disponible"},{"nombre":"F19","estado":"disponible"},
{"nombre":"A20","estado":"disponible"},{"nombre":"B20","estado":"disponible"},{"nombre":"C20","estado":"disponible"},{"nombre":"D20","estado":"disponible"},{"nombre":"E20","estado":"disponible"},{"nombre":"F20","estado":"disponible"},
{"nombre":"A21","estado":"disponible"},{"nombre":"B21","estado":"disponible"},{"nombre":"C21","estado":"disponible"},{"nombre":"D21","estado":"disponible"},{"nombre":"E21","estado":"disponible"},{"nombre":"F21","estado":"disponible"},
{"nombre":"A22","estado":"disponible"},{"nombre":"B22","estado":"disponible"},{"nombre":"C22","estado":"disponible"},{"nombre":"D22","estado":"disponible"},{"nombre":"E22","estado":"disponible"},{"nombre":"F22","estado":"disponible"},
{"nombre":"A23","estado":"disponible"},{"nombre":"B23","estado":"disponible"},{"nombre":"C23","estado":"disponible"},{"nombre":"D23","estado":"disponible"},{"nombre":"E23","estado":"disponible"},{"nombre":"F23","estado":"disponible"},
{"nombre":"A24","estado":"disponible"},{"nombre":"B24","estado":"disponible"},{"nombre":"C24","estado":"disponible"},{"nombre":"D24","estado":"disponible"},{"nombre":"E24","estado":"disponible"},{"nombre":"F24","estado":"disponible"},
{"nombre":"A25","estado":"disponible"},{"nombre":"B25","estado":"disponible"},{"nombre":"C25","estado":"disponible"},{"nombre":"D25","estado":"disponible"},{"nombre":"E25","estado":"disponible"},{"nombre":"F25","estado":"disponible"},
{"nombre":"A26","estado":"disponible"},{"nombre":"B26","estado":"disponible"},{"nombre":"C26","estado":"disponible"},{"nombre":"D26","estado":"disponible"},{"nombre":"E26","estado":"disponible"},{"nombre":"F26","estado":"disponible"},
{"nombre":"A27","estado":"disponible"},{"nombre":"B27","estado":"disponible"},{"nombre":"C27","estado":"disponible"},{"nombre":"D27","estado":"disponible"},{"nombre":"E27","estado":"disponible"},{"nombre":"F27","estado":"disponible"},
{"nombre":"A28","estado":"disponible"},{"nombre":"B28","estado":"disponible"},{"nombre":"C28","estado":"disponible"},{"nombre":"D28","estado":"disponible"},{"nombre":"E28","estado":"disponible"},{"nombre":"F28","estado":"disponible"},
{"nombre":"A29","estado":"disponible"},{"nombre":"B29","estado":"disponible"},{"nombre":"C29","estado":"disponible"},{"nombre":"D29","estado":"disponible"},{"nombre":"E29","estado":"disponible"},{"nombre":"F29","estado":"disponible"},
{"nombre":"A30","estado":"disponible"},{"nombre":"B30","estado":"disponible"},{"nombre":"C30","estado":"disponible"},{"nombre":"D30","estado":"disponible"},{"nombre":"E30","estado":"disponible"},{"nombre":"F30","estado":"disponible"},
{"nombre":"A31","estado":"disponible"},{"nombre":"B31","estado":"disponible"},{"nombre":"C31","estado":"disponible"},{"nombre":"D31","estado":"disponible"},{"nombre":"E31","estado":"disponible"},{"nombre":"F31","estado":"disponible"},
{"nombre":"A32","estado":"disponible"},{"nombre":"B32","estado":"disponible"},{"nombre":"C32","estado":"disponible"},{"nombre":"D32","estado":"disponible"},{"nombre":"E32","estado":"disponible"},{"nombre":"F32","estado":"disponible"},
{"nombre":"A33","estado":"disponible"},{"nombre":"B33","estado":"disponible"},{"nombre":"C33","estado":"disponible"},{"nombre":"D33","estado":"disponible"},{"nombre":"E33","estado":"disponible"},{"nombre":"F33","estado":"disponible"},
{"nombre":"A34","estado":"disponible"},{"nombre":"B34","estado":"disponible"},{"nombre":"C34","estado":"disponible"},{"nombre":"D34","estado":"disponible"},{"nombre":"E34","estado":"disponible"},{"nombre":"F34","estado":"disponible"},
{"nombre":"A35","estado":"disponible"},{"nombre":"B35","estado":"disponible"},{"nombre":"C35","estado":"disponible"},{"nombre":"D35","estado":"disponible"},{"nombre":"E35","estado":"disponible"},{"nombre":"F35","estado":"disponible"},
{"nombre":"A36","estado":"disponible"},{"nombre":"B36","estado":"disponible"},{"nombre":"C36","estado":"disponible"},{"nombre":"D36","estado":"disponible"},{"nombre":"E36","estado":"disponible"},{"nombre":"F36","estado":"disponible"},
{"nombre":"A37","estado":"disponible"},{"nombre":"B37","estado":"disponible"},{"nombre":"C37","estado":"disponible"},{"nombre":"D37","estado":"disponible"},{"nombre":"E37","estado":"disponible"},{"nombre":"F37","estado":"disponible"},
{"nombre":"A38","estado":"disponible"},{"nombre":"B38","estado":"disponible"},{"nombre":"C38","estado":"disponible"},{"nombre":"D38","estado":"disponible"},{"nombre":"E38","estado":"disponible"},{"nombre":"F38","estado":"disponible"},
{"nombre":"A39","estado":"disponible"},{"nombre":"B39","estado":"disponible"},{"nombre":"C39","estado":"disponible"},{"nombre":"D39","estado":"disponible"},{"nombre":"E39","estado":"disponible"},{"nombre":"F39","estado":"disponible"},
{"nombre":"A40","estado":"disponible"},{"nombre":"B40","estado":"disponible"},{"nombre":"C40","estado":"disponible"},{"nombre":"D40","estado":"disponible"},{"nombre":"E40","estado":"disponible"},{"nombre":"F40","estado":"disponible"},
{"nombre":"A41","estado":"disponible"},{"nombre":"B41","estado":"disponible"},{"nombre":"C41","estado":"disponible"},{"nombre":"D41","estado":"disponible"},{"nombre":"E41","estado":"disponible"},{"nombre":"F41","estado":"disponible"},
{"nombre":"A42","estado":"disponible"},{"nombre":"B42","estado":"disponible"},{"nombre":"C42","estado":"disponible"},{"nombre":"D42","estado":"disponible"}
]'::JSON
WHERE NOT (
    (origen LIKE '%México%' OR origen LIKE '%MX%' OR origen LIKE '%CDMX%' OR origen LIKE '%Guadalajara%' OR origen LIKE '%Cancún%' OR origen LIKE '%Monterrey%' OR origen LIKE '%Mexico%') 
    AND 
    (destino LIKE '%México%' OR destino LIKE '%MX%' OR destino LIKE '%CDMX%' OR destino LIKE '%Guadalajara%' OR destino LIKE '%Cancún%' OR destino LIKE '%Monterrey%' OR destino LIKE '%Mexico%')
);

-- Verificación final
SELECT 
    id,
    numero_vuelo,
    origen,
    destino,
    JSON_LENGTH(asientos) as total_asientos
FROM Vuelo
WHERE asientos IS NOT NULL;