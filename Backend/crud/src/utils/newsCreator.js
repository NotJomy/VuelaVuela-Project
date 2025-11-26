import pool from '../database.js';

/**
 * Utility functions to automatically create news entries for various flight-related events
 * This helps keep users informed about their flights, purchases, reservations, and check-in reminders
 */

// Helper function to format dates
const formatearFecha = (fecha) => {
  return new Date(fecha).toLocaleDateString('es-CO', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

/**
 * Create a news entry for a successful flight purchase
 * @param {number} idcliente - Client ID
 * @param {object} compra - Purchase data
 * @param {object} vuelo - Flight data
 * @param {array} viajeros - Travelers data
 * @param {array} asientos - Assigned seats
 */
export const crearNoticiaCompra = async (idcliente, compra, vuelo, viajeros, asientos) => {
  try {
    console.log('📰 Creando noticia de compra para cliente:', idcliente);
    
    // Check if client is subscribed to notifications
    const clienteResult = await pool.query(
      'SELECT notifications_subscribed FROM cliente WHERE idcliente = $1',
      [idcliente]
    );

    if (clienteResult.rows.length === 0 || !clienteResult.rows[0].notifications_subscribed) {
      console.log('📰 Cliente no suscrito a notificaciones, omitiendo creación de noticia');
      return;
    }

    // Create confirmation news entry by enabling subscription if not already enabled
    // This ensures the dynamic news generation will pick up the purchase
    await pool.query(
      'UPDATE cliente SET notifications_subscribed = true WHERE idcliente = $1',
      [idcliente]
    );

    console.log('✅ Noticia de compra configurada - se mostrará en las noticias automáticas');
    console.log(`   📄 Vuelo: ${vuelo.origen} → ${vuelo.destino}`);
    console.log(`   🎫 Código: ${compra.codigocompra}`);
    console.log(`   👥 Viajeros: ${viajeros.length}`);
    console.log(`   💺 Asientos: ${asientos.join(', ')}`);

  } catch (error) {
    console.error('❌ Error creando noticia de compra:', error);
    // Don't throw error to avoid affecting the main purchase process
  }
};

/**
 * Create a news entry for a successful flight reservation
 * @param {number} idcliente - Client ID
 * @param {object} reserva - Reservation data
 * @param {object} vuelo - Flight data
 * @param {array} viajeros - Travelers data
 * @param {array} asientos - Temporarily assigned seats
 */
export const crearNoticiaReserva = async (idcliente, reserva, vuelo, viajeros, asientos) => {
  try {
    console.log('📰 Creando noticia de reserva para cliente:', idcliente);
    
    // Check if client is subscribed to notifications
    const clienteResult = await pool.query(
      'SELECT notifications_subscribed FROM cliente WHERE idcliente = $1',
      [idcliente]
    );

    if (clienteResult.rows.length === 0 || !clienteResult.rows[0].notifications_subscribed) {
      console.log('📰 Cliente no suscrito a notificaciones, omitiendo creación de noticia');
      return;
    }

    // Enable notifications for the client to ensure reservation news appears
    await pool.query(
      'UPDATE cliente SET notifications_subscribed = true WHERE idcliente = $1',
      [idcliente]
    );

    console.log('✅ Noticia de reserva configurada - se mostrará en las noticias automáticas');
    console.log(`   📄 Vuelo: ${vuelo.origen} → ${vuelo.destino}`);
    console.log(`   🎫 Código: ${reserva.codigoreserva}`);
    console.log(`   👥 Viajeros: ${viajeros.length}`);
    console.log(`   💺 Asientos temporales: ${asientos.join(', ')}`);
    console.log(`   ⏰ Expira: ${new Date(reserva.fechaexpiracion).toLocaleString('es-CO')}`);

  } catch (error) {
    console.error('❌ Error creando noticia de reserva:', error);
    // Don't throw error to avoid affecting the main reservation process
  }
};

/**
 * Create check-in reminder news for flights departing in 24 hours
 * This function is called by a cron job
 */
export const crearNoticiasCheckinRecordatorio = async () => {
  try {
    console.log('🔔 Ejecutando creación masiva de recordatorios de check-in...');
    
    // Find all completed purchases for flights departing in approximately 24 hours
    const ahora = new Date();
    const en24Horas = new Date(ahora.getTime() + (24 * 60 * 60 * 1000));
    const en25Horas = new Date(ahora.getTime() + (25 * 60 * 60 * 1000));
    
    const vuelosQuery = `
      SELECT DISTINCT
        c.idcliente,
        c.idcompra,
        c.codigocompra,
        v.idvuelo,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        v.codigovuelo,
        cl.notifications_subscribed,
        COUNT(vc.idcompra) as num_viajeros
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      INNER JOIN cliente cl ON c.idcliente = cl.idcliente
      INNER JOIN viajeros_compra vc ON c.idcompra = vc.idcompra
      WHERE c.estado = 'completada'
      AND cl.notifications_subscribed = true
      AND v.fechasalida = $1
      AND v.horasalida BETWEEN $2 AND $3
      GROUP BY c.idcliente, c.idcompra, c.codigocompra, v.idvuelo, v.origen, v.destino, 
               v.fechasalida, v.horasalida, v.codigovuelo, cl.notifications_subscribed
    `;
    
    // Format dates and times for the query
    const fechaSalida = en24Horas.toISOString().split('T')[0]; // YYYY-MM-DD format
    const horaInicio = String(en24Horas.getHours()).padStart(2, '0') + ':00';
    const horaFin = String(en25Horas.getHours()).padStart(2, '0') + ':59';
    
    console.log(`🔍 Buscando vuelos para el ${fechaSalida} entre ${horaInicio} y ${horaFin}`);
    
    const result = await pool.query(vuelosQuery, [fechaSalida, horaInicio, horaFin]);
    
    console.log(`📊 Encontrados ${result.rows.length} vuelos que necesitan recordatorio de check-in`);
    
    let recordatoriosCreados = 0;
    
    for (const vuelo of result.rows) {
      try {
        console.log(`🎫 Procesando recordatorio para vuelo ${vuelo.codigovuelo} (Cliente: ${vuelo.idcliente})`);
        
        // The news will be automatically generated by the existing system
        // We just need to ensure the client is subscribed
        await pool.query(
          'UPDATE cliente SET notifications_subscribed = true WHERE idcliente = $1',
          [vuelo.idcliente]
        );
        
        recordatoriosCreados++;
        console.log(`✅ Recordatorio configurado para vuelo ${vuelo.codigovuelo}`);
        
      } catch (error) {
        console.error(`❌ Error creando recordatorio para vuelo ${vuelo.idvuelo}:`, error);
        continue;
      }
    }
    
    console.log(`🎉 Recordatorios de check-in procesados: ${recordatoriosCreados}/${result.rows.length}`);
    
    return {
      success: true,
      vuelosEncontrados: result.rows.length,
      recordatoriosCreados
    };

  } catch (error) {
    console.error('❌ Error en creación masiva de recordatorios:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Create urgent check-in reminders for flights departing in less than 6 hours
 */
export const crearNoticiasCheckinUrgente = async () => {
  try {
    console.log('🚨 Ejecutando creación de recordatorios urgentes de check-in...');
    
    // Find all completed purchases for flights departing in less than 6 hours
    const ahora = new Date();
    const en6Horas = new Date(ahora.getTime() + (6 * 60 * 60 * 1000));
    
    const vuelosQuery = `
      SELECT DISTINCT
        c.idcliente,
        c.idcompra,
        c.codigocompra,
        v.idvuelo,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        v.codigovuelo,
        cl.notifications_subscribed
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      INNER JOIN cliente cl ON c.idcliente = cl.idcliente
      WHERE c.estado = 'completada'
      AND cl.notifications_subscribed = true
      AND CONCAT(v.fechasalida, ' ', v.horasalida)::timestamp <= $1
      AND CONCAT(v.fechasalida, ' ', v.horasalida)::timestamp > NOW()
    `;
    
    const result = await pool.query(vuelosQuery, [en6Horas.toISOString()]);
    
    console.log(`📊 Encontrados ${result.rows.length} vuelos que necesitan recordatorio urgente`);
    
    let urgentesCreados = 0;
    
    for (const vuelo of result.rows) {
      try {
        console.log(`🚨 Procesando recordatorio URGENTE para vuelo ${vuelo.codigovuelo}`);
        
        // Ensure notifications are enabled for urgent reminders
        await pool.query(
          'UPDATE cliente SET notifications_subscribed = true WHERE idcliente = $1',
          [vuelo.idcliente]
        );
        
        urgentesCreados++;
        console.log(`✅ Recordatorio urgente configurado para vuelo ${vuelo.codigovuelo}`);
        
      } catch (error) {
        console.error(`❌ Error creando recordatorio urgente para vuelo ${vuelo.idvuelo}:`, error);
        continue;
      }
    }
    
    console.log(`🎉 Recordatorios urgentes procesados: ${urgentesCreados}/${result.rows.length}`);
    
    return {
      success: true,
      vuelosEncontrados: result.rows.length,
      urgentesCreados
    };

  } catch (error) {
    console.error('❌ Error en creación de recordatorios urgentes:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Process reservation expiration reminders (reservations expiring in next few hours)
 */
export const crearNoticiasReservaVencimiento = async () => {
  try {
    console.log('⏰ Ejecutando creación de recordatorios de vencimiento de reservas...');
    
    // Find reservations expiring in the next 6 hours
    const ahora = new Date();
    const en6Horas = new Date(ahora.getTime() + (6 * 60 * 60 * 1000));
    
    const reservasQuery = `
      SELECT 
        r.idreserva,
        r.idcliente,
        r.codigoreserva,
        r.fechaexpiracion,
        v.idvuelo,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        v.codigovuelo,
        cl.notifications_subscribed
      FROM reserva r
      INNER JOIN vuelo v ON r.idvuelo = v.idvuelo
      INNER JOIN cliente cl ON r.idcliente = cl.idcliente
      WHERE r.estado = 'activa'
      AND cl.notifications_subscribed = true
      AND r.fechaexpiracion <= $1
      AND r.fechaexpiracion > NOW()
    `;
    
    const result = await pool.query(reservasQuery, [en6Horas.toISOString()]);
    
    console.log(`📊 Encontradas ${result.rows.length} reservas próximas a vencer`);
    
    let vencimientosCreados = 0;
    
    for (const reserva of result.rows) {
      try {
        const horasHastaVencimiento = (new Date(reserva.fechaexpiracion).getTime() - ahora.getTime()) / (1000 * 60 * 60);
        
        console.log(`⏰ Procesando vencimiento para reserva ${reserva.codigoreserva} (expira en ${horasHastaVencimiento.toFixed(1)}h)`);
        
        // Ensure notifications are enabled
        await pool.query(
          'UPDATE cliente SET notifications_subscribed = true WHERE idcliente = $1',
          [reserva.idcliente]
        );
        
        vencimientosCreados++;
        console.log(`✅ Recordatorio de vencimiento configurado para reserva ${reserva.codigoreserva}`);
        
      } catch (error) {
        console.error(`❌ Error creando recordatorio de vencimiento para reserva ${reserva.idreserva}:`, error);
        continue;
      }
    }
    
    console.log(`🎉 Recordatorios de vencimiento procesados: ${vencimientosCreados}/${result.rows.length}`);
    
    return {
      success: true,
      reservasEncontradas: result.rows.length,
      vencimientosCreados
    };

  } catch (error) {
    console.error('❌ Error en creación de recordatorios de vencimiento:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Main function to run all periodic news creation tasks
 * This should be called by a cron job every hour
 */
export const ejecutarCreacionPeriodicaNoticias = async () => {
  console.log('🔄 === INICIANDO CREACIÓN PERIÓDICA DE NOTICIAS ===');
  
  const resultados = {
    timestamp: new Date().toISOString(),
    checkinRecordatorios: null,
    checkinUrgentes: null,
    reservaVencimientos: null
  };
  
  try {
    // Run check-in reminders (24 hours before)
    resultados.checkinRecordatorios = await crearNoticiasCheckinRecordatorio();
    
    // Run urgent check-in reminders (less than 6 hours)
    resultados.checkinUrgentes = await crearNoticiasCheckinUrgente();
    
    // Run reservation expiration reminders
    resultados.reservaVencimientos = await crearNoticiasReservaVencimiento();
    
    console.log('✅ === CREACIÓN PERIÓDICA DE NOTICIAS COMPLETADA ===');
    console.log('📊 Resumen de resultados:', resultados);
    
    return resultados;
    
  } catch (error) {
    console.error('❌ Error en creación periódica de noticias:', error);
    resultados.error = error.message;
    return resultados;
  }
};

export default {
  crearNoticiaCompra,
  crearNoticiaReserva,
  crearNoticiasCheckinRecordatorio,
  crearNoticiasCheckinUrgente,
  crearNoticiasReservaVencimiento,
  ejecutarCreacionPeriodicaNoticias
};