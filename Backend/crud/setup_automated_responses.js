// Script para insertar respuestas automáticas de prueba
import pool from './src/database.js';

async function createAutomatedResponses() {
  console.log('🤖 Creando respuestas automáticas de prueba...');
  
  try {
    // Verificar si la tabla existe
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'chat_automated_responses'
      );
    `);
    
    if (!tableCheck.rows[0].exists) {
      console.log('❌ La tabla chat_automated_responses no existe');
      console.log('💡 Necesitas ejecutar las migraciones de chat primero');
      return;
    }
    
    // Insertar respuestas automáticas
    const responses = [
      {
        question: '¿Cómo puedo buscar vuelos?',
        response: 'Para buscar vuelos, ve a la página principal y utiliza nuestro buscador. Selecciona tu ciudad de origen, destino, fechas de viaje y el número de pasajeros. Luego haz clic en "Buscar vuelos" para ver todas las opciones disponibles.',
        category: 'vuelos'
      },
      {
        question: '¿Puedo cambiar mi vuelo?',
        response: 'Sí, puedes cambiar tu vuelo según las políticas de la aerolínea. Para hacer cambios, ve a tu perfil, selecciona "Mis reservas" y busca la opción "Modificar vuelo". Ten en cuenta que pueden aplicar tarifas adicionales.',
        category: 'vuelos'
      },
      {
        question: '¿Qué documentos necesito para viajar?',
        response: 'Los documentos necesarios dependen de tu destino. Para vuelos nacionales necesitas tu cédula de identidad. Para vuelos internacionales necesitas pasaporte vigente y posibles visas. Te recomendamos verificar los requisitos específicos del país de destino.',
        category: 'documentos'
      },
      {
        question: '¿Cómo puedo cancelar mi reserva?',
        response: 'Para cancelar tu reserva, ingresa a tu perfil, ve a "Mis reservas", selecciona el vuelo que deseas cancelar y haz clic en "Cancelar reserva". Las políticas de cancelación varían según la aerolínea y tipo de tarifa.',
        category: 'reservas'
      },
      {
        question: '¿Puedo elegir mi asiento?',
        response: 'Sí, puedes elegir tu asiento durante el proceso de reserva o posteriormente en la sección "Selección de asientos". Algunos asientos pueden tener un costo adicional dependiendo de su ubicación y clase.',
        category: 'asientos'
      }
    ];
    
    for (let i = 0; i < responses.length; i++) {
      const response = responses[i];
      await pool.query(`
        INSERT INTO chat_automated_responses (
          question, response, category, is_active, show_in_menu, menu_order, requires_admin_followup
        ) VALUES ($1, $2, $3, true, true, $4, false)
        ON CONFLICT (question) DO NOTHING
      `, [response.question, response.response, response.category, i + 1]);
      
      console.log(`✅ Respuesta ${i + 1} creada: ${response.question}`);
    }
    
    // Verificar cuántas respuestas tenemos
    const count = await pool.query('SELECT COUNT(*) FROM chat_automated_responses WHERE is_active = true');
    console.log(`🎉 Total de respuestas automáticas activas: ${count.rows[0].count}`);
    
  } catch (error) {
    console.error('❌ Error creando respuestas automáticas:', error);
  } finally {
    await pool.end();
  }
}

createAutomatedResponses();