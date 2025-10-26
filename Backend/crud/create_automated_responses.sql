-- Script para crear respuestas automáticas de prueba para el sistema de chat
-- Ejecutar en la base de datos PostgreSQL

-- Crear respuestas automáticas de ejemplo si no existen
INSERT INTO chat_automated_responses (question, response, category, is_active, show_in_menu, menu_order, requires_admin_followup) VALUES 

('¿Cómo puedo buscar vuelos?', 
'Para buscar vuelos, ve a la página principal y utiliza nuestro buscador. Selecciona tu ciudad de origen, destino, fechas de viaje y el número de pasajeros. Luego haz clic en "Buscar vuelos" para ver todas las opciones disponibles.',
'vuelos', 
true, 
true, 
1, 
false),

('¿Puedo cambiar mi vuelo?', 
'Sí, puedes cambiar tu vuelo según las políticas de la aerolínea. Para hacer cambios, ve a tu perfil, selecciona "Mis reservas" y busca la opción "Modificar vuelo". Ten en cuenta que pueden aplicar tarifas adicionales.',
'vuelos', 
true, 
true, 
2, 
false),

('¿Qué documentos necesito para viajar?', 
'Los documentos necesarios dependen de tu destino. Para vuelos nacionales necesitas tu cédula de identidad. Para vuelos internacionales necesitas pasaporte vigente y posibles visas. Te recomendamos verificar los requisitos específicos del país de destino.',
'vuelos', 
true, 
true, 
3, 
false),

('¿Cómo puedo cancelar mi reserva?', 
'Para cancelar tu reserva, ingresa a tu perfil, ve a "Mis reservas", selecciona el vuelo que deseas cancelar y haz clic en "Cancelar reserva". Las políticas de cancelación varían según la aerolínea y tipo de tarifa.',
'reservas', 
true, 
true, 
4, 
false),

('¿Puedo elegir mi asiento?', 
'Sí, puedes elegir tu asiento durante el proceso de reserva o posteriormente en la sección "Selección de asientos". Algunos asientos pueden tener un costo adicional dependiendo de su ubicación y clase.',
'asientos', 
true, 
true, 
5, 
false),

('¿Cómo funciona el check-in online?', 
'El check-in online está disponible desde 24 horas antes de tu vuelo. Ve a la sección "Check-in" en tu perfil, ingresa tu código de reserva o número de documento y sigue las instrucciones. Podrás descargar tu pase de abordar.',
'checkin', 
true, 
true, 
6, 
false),

('Tengo un problema con mi pago', 
'Lamento que tengas problemas con el pago. Un agente especializado te ayudará con este tema. Por favor proporciona los detalles de tu transacción.',
'pagos', 
true, 
true, 
7, 
true)

ON CONFLICT (question) DO NOTHING;