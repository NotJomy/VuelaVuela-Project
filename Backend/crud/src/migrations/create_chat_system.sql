-- =====================================================================================
-- MIGRACIÓN: Sistema de Chat Cliente-Administrador
-- Fecha: 2025-10-24
-- Descripción: 
-- 1. Tabla de conversaciones entre clientes y administradores
-- 2. Tabla de mensajes del chat
-- 3. Tabla de respuestas automáticas predefinidas
-- 4. Tabla para tracking de usuarios conectados
-- =====================================================================================

-- ====================================================================================
-- TABLA: chat_conversations
-- Descripción: Almacena las conversaciones entre clientes y administradores
-- ====================================================================================
CREATE TABLE chat_conversations (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES cliente(idcliente) ON DELETE CASCADE,
    admin_id INTEGER REFERENCES administrador(idadmin) ON DELETE SET NULL,
    status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'closed', 'resolved')),
    priority VARCHAR(10) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    category VARCHAR(50) DEFAULT 'general',
    subject VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    closed_at TIMESTAMP WITH TIME ZONE NULL,
    -- Metadatos adicionales
    client_satisfaction_rating INTEGER CHECK (client_satisfaction_rating >= 1 AND client_satisfaction_rating <= 5),
    admin_notes TEXT,
    -- Índices
    CONSTRAINT unique_active_conversation_per_client 
        EXCLUDE (client_id WITH =) WHERE (status IN ('waiting', 'active'))
);

-- Crear índices para optimizar consultas
CREATE INDEX idx_chat_conversations_client_id ON chat_conversations(client_id);
CREATE INDEX idx_chat_conversations_admin_id ON chat_conversations(admin_id);
CREATE INDEX idx_chat_conversations_status ON chat_conversations(status);
CREATE INDEX idx_chat_conversations_created_at ON chat_conversations(created_at DESC);
CREATE INDEX idx_chat_conversations_priority ON chat_conversations(priority);

-- ====================================================================================
-- TABLA: chat_messages
-- Descripción: Almacena todos los mensajes del chat
-- ====================================================================================
CREATE TABLE chat_messages (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
    sender_type VARCHAR(10) NOT NULL CHECK (sender_type IN ('client', 'admin', 'system')),
    sender_id INTEGER NOT NULL, -- ID del cliente o admin que envía
    message TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file', 'automated', 'system')),
    is_read BOOLEAN DEFAULT FALSE,
    is_automated BOOLEAN DEFAULT FALSE,
    -- Metadatos del mensaje
    reply_to_message_id INTEGER REFERENCES chat_messages(id) ON DELETE SET NULL,
    attachment_url VARCHAR(500),
    attachment_type VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    -- Datos para mensajes del sistema
    system_event_type VARCHAR(50), -- 'conversation_started', 'admin_joined', 'conversation_closed', etc.
    metadata JSONB DEFAULT '{}'::JSONB
);

-- Crear índices
CREATE INDEX idx_chat_messages_conversation_id ON chat_messages(conversation_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at DESC);
CREATE INDEX idx_chat_messages_sender ON chat_messages(sender_type, sender_id);
CREATE INDEX idx_chat_messages_is_read ON chat_messages(is_read);
CREATE INDEX idx_chat_messages_system_event ON chat_messages(system_event_type) WHERE system_event_type IS NOT NULL;

-- ====================================================================================
-- TABLA: chat_automated_responses
-- Descripción: Respuestas automáticas para preguntas frecuentes
-- ====================================================================================
CREATE TABLE chat_automated_responses (
    id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    question VARCHAR(255) NOT NULL,
    keywords TEXT[], -- Array de palabras clave para matching
    response TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by INTEGER REFERENCES administrador(idadmin) ON DELETE SET NULL,
    -- Configuración adicional
    show_in_menu BOOLEAN DEFAULT TRUE,
    menu_order INTEGER DEFAULT 0,
    requires_admin_followup BOOLEAN DEFAULT FALSE
);

-- Crear índices
CREATE INDEX idx_chat_automated_category ON chat_automated_responses(category);
CREATE INDEX idx_chat_automated_active ON chat_automated_responses(is_active);
CREATE INDEX idx_chat_automated_menu ON chat_automated_responses(show_in_menu, menu_order);
CREATE INDEX idx_chat_automated_keywords ON chat_automated_responses USING GIN(keywords);

-- ====================================================================================
-- TABLA: chat_online_users
-- Descripción: Tracking de usuarios conectados en tiempo real
-- ====================================================================================
CREATE TABLE chat_online_users (
    id SERIAL PRIMARY KEY,
    user_type VARCHAR(10) NOT NULL CHECK (user_type IN ('client', 'admin')),
    user_id INTEGER NOT NULL,
    socket_id VARCHAR(100) NOT NULL,
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_available BOOLEAN DEFAULT TRUE, -- Para admins: indica si están disponibles para tomar chats
    current_conversation_id INTEGER REFERENCES chat_conversations(id) ON DELETE SET NULL,
    -- Metadatos de conexión
    user_agent TEXT,
    ip_address INET,
    connected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    -- Constraint único por socket
    UNIQUE(socket_id)
);

-- Crear índices
CREATE INDEX idx_chat_online_users_type_id ON chat_online_users(user_type, user_id);
CREATE INDEX idx_chat_online_users_last_seen ON chat_online_users(last_seen);
CREATE INDEX idx_chat_online_users_available ON chat_online_users(is_available) WHERE user_type = 'admin';

-- ====================================================================================
-- FUNCIONES Y TRIGGERS
-- ====================================================================================

-- Función para actualizar timestamp de updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para chat_conversations
CREATE TRIGGER update_chat_conversations_updated_at 
    BEFORE UPDATE ON chat_conversations 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger para chat_automated_responses
CREATE TRIGGER update_chat_automated_responses_updated_at 
    BEFORE UPDATE ON chat_automated_responses 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Función para actualizar timestamp de conversación cuando se añade mensaje
CREATE OR REPLACE FUNCTION update_conversation_on_message()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE chat_conversations 
    SET updated_at = NOW()
    WHERE id = NEW.conversation_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para actualizar conversación cuando se añade mensaje
CREATE TRIGGER update_conversation_on_new_message
    AFTER INSERT ON chat_messages
    FOR EACH ROW 
    EXECUTE FUNCTION update_conversation_on_message();

-- ====================================================================================
-- DATOS INICIALES: Respuestas automáticas predefinidas
-- ====================================================================================

INSERT INTO chat_automated_responses (category, question, keywords, response, show_in_menu, menu_order, requires_admin_followup) VALUES
-- Preguntas sobre vuelos
('vuelos', '¿Cómo puedo buscar vuelos?', ARRAY['buscar', 'vuelos', 'como', 'encontrar'], 
 'Para buscar vuelos, ve a la página principal y utiliza nuestro buscador. Selecciona origen, destino, fecha y número de pasajeros. También puedes filtrar por precio.', 
 true, 1, false),

('vuelos', '¿Puedo cambiar mi vuelo?', ARRAY['cambiar', 'vuelo', 'modificar', 'fecha'], 
 'Sí, puedes cambiar tu vuelo. Las modificaciones están sujetas a disponibilidad y pueden aplicar cargos adicionales. Contáctanos para ayudarte con el cambio.', 
 true, 2, false),

('vuelos', '¿Qué documentos necesito para viajar?', ARRAY['documentos', 'viajar', 'cedula', 'pasaporte'], 
 'Para vuelos nacionales necesitas cédula de ciudadanía. Para vuelos internacionales necesitas pasaporte vigente. Te recomendamos verificar los requisitos del país de destino.', 
 true, 3, false),

-- Preguntas sobre equipaje
('equipaje', '¿Cuánto equipaje puedo llevar?', ARRAY['equipaje', 'maleta', 'peso', 'llevar'], 
 'Equipaje de mano: máximo 10kg. Equipaje facturado: hasta 23kg para vuelos nacionales y 32kg para internacionales. Consulta nuestra política completa de equipaje.', 
 true, 4, false),

('equipaje', '¿Puedo llevar líquidos en el equipaje de mano?', ARRAY['liquidos', 'equipaje', 'mano', 'botella'], 
 'Sí, puedes llevar líquidos en recipientes de máximo 100ml cada uno, todos dentro de una bolsa transparente de 1 litro. Los medicamentos están exentos de esta restricción.', 
 true, 5, false),

-- Preguntas sobre pagos
('pagos', '¿Qué métodos de pago aceptan?', ARRAY['pago', 'tarjeta', 'efectivo', 'transferencia'], 
 'Aceptamos tarjetas de crédito y débito (Visa, MasterCard), PSE, y transferencias bancarias. Todos los pagos son procesados de forma segura.', 
 true, 6, false),

('pagos', '¿Es seguro pagar online?', ARRAY['seguro', 'pago', 'online', 'tarjeta'], 
 'Sí, utilizamos encriptación SSL de 256 bits y cumplimos con los estándares PCI DSS para proteger tu información financiera. Tus datos están completamente seguros.', 
 true, 7, false),

-- Preguntas sobre check-in
('checkin', '¿Cómo hago el check-in online?', ARRAY['checkin', 'online', 'como', 'hacer'], 
 'Puedes hacer check-in online desde 24 horas antes de tu vuelo. Ve a la sección "Check-in" en nuestra página, ingresa tu código de reserva y selecciona tu asiento.', 
 true, 8, false),

('checkin', '¿Hasta cuándo puedo hacer check-in?', ARRAY['checkin', 'tiempo', 'cuando', 'limite'], 
 'El check-in online cierra 2 horas antes del vuelo para nacionales y 3 horas para internacionales. Te recomendamos hacerlo con anticipación para mejores asientos.', 
 true, 9, false),

-- Preguntas sobre cancelaciones
('cancelaciones', '¿Puedo cancelar mi vuelo?', ARRAY['cancelar', 'vuelo', 'devolucion', 'reembolso'], 
 'Sí, puedes cancelar tu vuelo. Las políticas de reembolso varían según el tipo de tarifa. Las tarifas flexibles permiten cancelación sin cargo hasta 24 horas antes.', 
 true, 10, false),

-- Emergencias
('emergencia', 'Tengo una emergencia', ARRAY['emergencia', 'urgente', 'ayuda', 'problema'], 
 'Entiendo que tienes una situación urgente. Te conectaré inmediatamente con un agente especializado para brindarte asistencia personalizada.', 
 false, 0, true),

-- Contacto general
('contacto', 'Quiero hablar con un agente', ARRAY['agente', 'persona', 'humano', 'hablar'], 
 'Por supuesto, te conectaré con uno de nuestros agentes. Por favor, describe brevemente tu consulta para dirigirte al especialista correcto.', 
 true, 11, false);

-- ====================================================================================
-- VISTAS ÚTILES PARA EL PANEL DE ADMINISTRACIÓN
-- ====================================================================================

-- Vista: Conversaciones activas con información del cliente
CREATE VIEW chat_active_conversations_view AS
SELECT 
    cc.id as conversation_id,
    cc.client_id,
    cc.admin_id,
    cc.status,
    cc.priority,
    cc.category,
    cc.subject,
    cc.created_at,
    cc.updated_at,
    -- Información del cliente
    c.nombre as client_name,
    c.apellido as client_lastname,
    c.correo as client_email,
    -- Información del admin asignado
    a.nombre as admin_name,
    a.apellido as admin_lastname,
    -- Estadísticas de mensajes
    COUNT(cm.id) as total_messages,
    COUNT(cm.id) FILTER (WHERE cm.is_read = false AND cm.sender_type = 'client') as unread_client_messages,
    MAX(cm.created_at) as last_message_at
FROM chat_conversations cc
LEFT JOIN cliente c ON cc.client_id = c.idcliente
LEFT JOIN administrador a ON cc.admin_id = a.idadmin
LEFT JOIN chat_messages cm ON cc.id = cm.conversation_id
WHERE cc.status IN ('waiting', 'active')
GROUP BY cc.id, c.idcliente, a.idadmin
ORDER BY cc.priority DESC, cc.updated_at DESC;

-- Vista: Estadísticas generales del chat
CREATE VIEW chat_statistics_view AS
SELECT 
    COUNT(*) FILTER (WHERE status = 'waiting') as conversations_waiting,
    COUNT(*) FILTER (WHERE status = 'active') as conversations_active,
    COUNT(*) FILTER (WHERE status = 'closed') as conversations_closed_today,
    COUNT(DISTINCT client_id) as total_clients_today,
    COUNT(DISTINCT admin_id) FILTER (WHERE admin_id IS NOT NULL) as admins_active_today,
    AVG(client_satisfaction_rating) as avg_satisfaction_rating
FROM chat_conversations 
WHERE created_at >= CURRENT_DATE;

-- ====================================================================================
-- FUNCIÓN DE LIMPIEZA: Eliminar usuarios desconectados
-- ====================================================================================
CREATE OR REPLACE FUNCTION cleanup_offline_users()
RETURNS void AS $$
BEGIN
    DELETE FROM chat_online_users 
    WHERE last_seen < NOW() - INTERVAL '5 minutes';
END;
$$ LANGUAGE plpgsql;

-- ====================================================================================
-- COMENTARIOS Y DOCUMENTACIÓN
-- ====================================================================================

-- Crear comentarios en las tablas para documentación
COMMENT ON TABLE chat_conversations IS 'Almacena las conversaciones entre clientes y administradores';
COMMENT ON TABLE chat_messages IS 'Almacena todos los mensajes del sistema de chat';
COMMENT ON TABLE chat_automated_responses IS 'Respuestas automáticas predefinidas para FAQ';
COMMENT ON TABLE chat_online_users IS 'Tracking de usuarios conectados en tiempo real';

COMMENT ON COLUMN chat_conversations.status IS 'waiting: esperando admin, active: conversación activa, closed: cerrada, resolved: resuelta';
COMMENT ON COLUMN chat_conversations.priority IS 'Prioridad de la conversación: low, normal, high, urgent';
COMMENT ON COLUMN chat_messages.sender_type IS 'Tipo de remitente: client, admin, system';
COMMENT ON COLUMN chat_messages.message_type IS 'Tipo de mensaje: text, image, file, automated, system';
