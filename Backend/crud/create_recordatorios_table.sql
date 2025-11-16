-- Crear tabla para recordatorios enviados
CREATE TABLE IF NOT EXISTS recordatorios_enviados (
    id SERIAL PRIMARY KEY,
    idreserva INTEGER NOT NULL REFERENCES reserva(idreserva) ON DELETE CASCADE,
    tipo_recordatorio VARCHAR(20) NOT NULL CHECK (tipo_recordatorio IN ('24h', '2h')),
    fecha_enviado TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    email_enviado VARCHAR(255) NOT NULL,
    UNIQUE(idreserva, tipo_recordatorio, email_enviado)
);

-- Crear índice para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_recordatorios_reserva ON recordatorios_enviados(idreserva);
CREATE INDEX IF NOT EXISTS idx_recordatorios_fecha ON recordatorios_enviados(fecha_enviado);

COMMENT ON TABLE recordatorios_enviados IS 'Tabla para rastrear recordatorios enviados para evitar duplicados';
COMMENT ON COLUMN recordatorios_enviados.tipo_recordatorio IS 'Tipo de recordatorio: 24h (24 horas antes) o 2h (2 horas antes)';