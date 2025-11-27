-- Tabla para registrar check-ins realizados
CREATE TABLE IF NOT EXISTS checkin_realizado (
    idcheckin SERIAL PRIMARY KEY,
    idcompra INTEGER,
    idreserva INTEGER,
    idcliente INTEGER NOT NULL,
    idvuelo INTEGER NOT NULL,
    numerosilla VARCHAR(10) NOT NULL,
    documento VARCHAR(50) NOT NULL,
    fechacheckin TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    pdfenviado BOOLEAN DEFAULT FALSE,
    correoenviado VARCHAR(255),
    CONSTRAINT fk_checkin_compra FOREIGN KEY (idcompra) REFERENCES compra(idcompra) ON DELETE CASCADE,
    CONSTRAINT fk_checkin_reserva FOREIGN KEY (idreserva) REFERENCES reserva(idreserva) ON DELETE CASCADE,
    CONSTRAINT fk_checkin_cliente FOREIGN KEY (idcliente) REFERENCES cliente(idcliente) ON DELETE CASCADE,
    CONSTRAINT fk_checkin_vuelo FOREIGN KEY (idvuelo) REFERENCES vuelo(idvuelo) ON DELETE CASCADE,
    CONSTRAINT chk_compra_or_reserva CHECK (
        (idcompra IS NOT NULL AND idreserva IS NULL) OR 
        (idcompra IS NULL AND idreserva IS NOT NULL)
    )
);

-- Índices para mejorar consultas
CREATE INDEX IF NOT EXISTS idx_checkin_idcompra ON checkin_realizado(idcompra);
CREATE INDEX IF NOT EXISTS idx_checkin_idreserva ON checkin_realizado(idreserva);
CREATE INDEX IF NOT EXISTS idx_checkin_idcliente ON checkin_realizado(idcliente);
CREATE INDEX IF NOT EXISTS idx_checkin_idvuelo ON checkin_realizado(idvuelo);
CREATE INDEX IF NOT EXISTS idx_checkin_documento ON checkin_realizado(documento);

-- Comentarios
COMMENT ON TABLE checkin_realizado IS 'Registro de check-ins realizados por los clientes';
COMMENT ON COLUMN checkin_realizado.pdfenviado IS 'Indica si el PDF del pase de abordar fue enviado por correo';
