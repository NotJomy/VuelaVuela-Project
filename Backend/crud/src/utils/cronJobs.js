import cron from 'node-cron';
import pool from '../database.js';
import { createTransport } from 'nodemailer';
import { ejecutarCreacionPeriodicaNoticias } from './newsCreator.js';

// Configurar transporter de email
const transporter = createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'tu-email@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'tu-password'
  }
});

/**
 * Tarea para expirar reservas vencidas
 * Se ejecuta cada 5 minutos
 */
const expirarReservasVencidas = async () => {
  const client = await pool.connect();
  
  try {
    console.log('🔄 [CRON] Ejecutando verificación de reservas expiradas...');
    
    await client.query('BEGIN');

    // Buscar reservas pendientes que hayan expirado
    const reservasExpiradas = await client.query(`
      SELECT 
        r.*,
        v.origen,
        v.destino,
        v.fechasalida
      FROM reserva r
      INNER JOIN vuelo v ON r.idvuelo = v.idvuelo
      WHERE r.estado = 'pendiente' 
      AND r.fechaexpiracion < NOW()
    `);

    if (reservasExpiradas.rows.length === 0) {
      console.log('✅ [CRON] No hay reservas expiradas');
      await client.query('COMMIT');
      return;
    }

    console.log(`⚠️ [CRON] Encontradas ${reservasExpiradas.rows.length} reservas expiradas`);

    for (const reserva of reservasExpiradas.rows) {
      try {
        // Obtener viajeros de la reserva
        const viajerosResult = await client.query(
          'SELECT * FROM viajeros_reserva WHERE idreserva = $1',
          [reserva.idreserva]
        );

        const viajeros = viajerosResult.rows;
        const cantidadViajeros = viajeros.length;

        // Obtener asientos a liberar
        const asientosALiberar = viajeros.map(v => v.numerosilla);
        
        // Obtener JSON actual de asientos
        const vueloAsientosResult = await client.query(
          'SELECT asientos FROM vuelo WHERE idvuelo = $1',
          [reserva.idvuelo]
        );
        
        let asientosJson = vueloAsientosResult.rows[0].asientos;
        
        // Marcar asientos como disponibles en el JSON
        for (const asientoALiberar of asientosALiberar) {
          const asientoIndex = asientosJson.findIndex(a => a.nombre === asientoALiberar);
          if (asientoIndex !== -1) {
            asientosJson[asientoIndex].estado = 'disponible';
          }
        }

        // Actualizar estado de la reserva
        await client.query(`
          UPDATE reserva 
          SET estado = 'expirada'
          WHERE idreserva = $1
        `, [reserva.idreserva]);

        // Actualizar JSON de asientos
        await client.query(`
          UPDATE vuelo 
          SET asientos = $1
          WHERE idvuelo = $2
        `, [JSON.stringify(asientosJson), reserva.idvuelo]);

        console.log(`✅ [CRON] Reserva ${reserva.codigoreserva} expirada y asientos liberados (${cantidadViajeros} asientos)`);

        // Enviar emails de notificación a todos los viajeros
        for (const viajero of viajeros) {
          try {
            await transporter.sendMail({
              from: process.env.EMAIL_USER || 'noreply@vuelavuela.com',
              to: viajero.correo,
              subject: `Reserva expirada - ${reserva.codigoreserva}`,
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                  <h2 style="color: #dc2626;">Tu reserva ha expirado ⏰</h2>
                  <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <p><strong>Reserva:</strong> ${reserva.codigoreserva}</p>
                    <p><strong>Vuelo:</strong> ${reserva.origen} → ${reserva.destino}</p>
                    <p><strong>Fecha del vuelo:</strong> ${new Date(reserva.fechasalida).toLocaleDateString('es-CO')}</p>
                    <p><strong>Fecha de expiración:</strong> ${new Date(reserva.fechaexpiracion).toLocaleString('es-CO')}</p>
                  </div>
                  <p>Tu reserva ha expirado porque no se completó el pago dentro de las 24 horas. Los asientos han sido liberados.</p>
                  <p>Si aún deseas volar, puedes realizar una nueva búsqueda y reserva en nuestro sitio web.</p>
                  <div style="text-align: center; margin-top: 30px;">
                    <a href="http://localhost:3000/busqueda" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">Buscar Vuelos</a>
                  </div>
                  <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">Si tienes preguntas, contáctanos en soporte@vuelavuela.com</p>
                </div>
              `
            });
            console.log(`📧 [CRON] Email de expiración enviado a ${viajero.correo}`);
          } catch (emailError) {
            console.error(`❌ [CRON] Error enviando email a ${viajero.correo}:`, emailError.message);
          }
        }

      } catch (error) {
        console.error(`❌ [CRON] Error procesando reserva ${reserva.idreserva}:`, error);
        // Continuar con la siguiente reserva
      }
    }

    await client.query('COMMIT');
    console.log(`✅ [CRON] Proceso completado: ${reservasExpiradas.rows.length} reservas expiradas`);

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ [CRON] Error en el proceso de expiración:', error);
  } finally {
    client.release();
  }
};

/**
 * Tarea para enviar recordatorios de reservas próximas a expirar
 * Se ejecuta cada 30 minutos
 */
const enviarRecordatoriosReservas = async () => {
  try {
    console.log('📧 [CRON] Verificando reservas próximas a expirar...');

    // Primero, crear la tabla si no existe
    await pool.query(`
      CREATE TABLE IF NOT EXISTS recordatorios_enviados (
        id SERIAL PRIMARY KEY,
        idreserva INTEGER NOT NULL,
        fecha_envio TIMESTAMP DEFAULT NOW(),
        FOREIGN KEY (idreserva) REFERENCES reserva(idreserva) ON DELETE CASCADE
      )
    `);

    // Buscar reservas que expiran en las próximas 2 horas
    const reservasProximas = await pool.query(`
      SELECT 
        r.*,
        v.origen,
        v.destino,
        v.fechasalida,
        v.costo
      FROM reserva r
      INNER JOIN vuelo v ON r.idvuelo = v.idvuelo
      WHERE r.estado = 'pendiente'
      AND r.fechaexpiracion BETWEEN NOW() AND NOW() + INTERVAL '2 hours'
      AND NOT EXISTS (
        SELECT 1 FROM recordatorios_enviados 
        WHERE idreserva = r.idreserva
      )
    `);

    if (reservasProximas.rows.length === 0) {
      console.log('✅ [CRON] No hay reservas próximas a expirar');
      return;
    }

    console.log(`⚠️ [CRON] Encontradas ${reservasProximas.rows.length} reservas próximas a expirar`);

    for (const reserva of reservasProximas.rows) {
      try {
        // Obtener viajeros
        const viajerosResult = await pool.query(
          'SELECT * FROM viajeros_reserva WHERE idreserva = $1',
          [reserva.idreserva]
        );

        const viajeros = viajerosResult.rows;
        const tiempoRestante = new Date(reserva.fechaexpiracion) - new Date();
        const horasRestantes = Math.floor(tiempoRestante / (1000 * 60 * 60));
        const minutosRestantes = Math.floor((tiempoRestante % (1000 * 60 * 60)) / (1000 * 60));

        // Calcular costo total
        let costoTotal = 0;
        for (const viajero of viajeros) {
          costoTotal += viajero.clase === 'primera' 
            ? parseFloat(reserva.costo) * 1.5 
            : parseFloat(reserva.costo);
        }

        // Enviar recordatorio a cada viajero
        for (const viajero of viajeros) {
          try {
            await transporter.sendMail({
              from: process.env.EMAIL_USER || 'noreply@vuelavuela.com',
              to: viajero.correo,
              subject: `⏰ Tu reserva expira pronto - ${reserva.codigoreserva}`,
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                  <h2 style="color: #ea580c;">⏰ ¡Tu reserva está por expirar!</h2>
                  <div style="background: #fed7aa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <p style="font-size: 18px; margin: 0;"><strong>Tiempo restante: ${horasRestantes}h ${minutosRestantes}m</strong></p>
                  </div>
                  <p>Hola ${viajero.nombres} ${viajero.apellidos},</p>
                  <p>Tu reserva <strong>${reserva.codigoreserva}</strong> expirará pronto. Completa tu pago antes de que sea demasiado tarde.</p>
                  <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <p><strong>Vuelo:</strong> ${reserva.origen} → ${reserva.destino}</p>
                    <p><strong>Fecha del vuelo:</strong> ${new Date(reserva.fechasalida).toLocaleDateString('es-CO')}</p>
                    <p><strong>Costo total:</strong> $${costoTotal.toLocaleString('es-CO')} COP</p>
                    <p><strong>Expira:</strong> ${new Date(reserva.fechaexpiracion).toLocaleString('es-CO')}</p>
                  </div>
                  <div style="text-align: center; margin-top: 30px;">
                    <a href="http://localhost:3000/confirmar-reserva?idreserva=${reserva.idreserva}" style="background: #dc2626; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-size: 16px; font-weight: bold;">Completar Pago Ahora</a>
                  </div>
                  <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">Si no completas el pago, tu reserva será cancelada automáticamente y los asientos serán liberados.</p>
                </div>
              `
            });
            console.log(`📧 [CRON] Recordatorio enviado a ${viajero.correo}`);
          } catch (emailError) {
            console.error(`❌ [CRON] Error enviando recordatorio a ${viajero.correo}:`, emailError.message);
          }
        }

        // Marcar que se envió el recordatorio
        await pool.query(
          'INSERT INTO recordatorios_enviados (idreserva) VALUES ($1)',
          [reserva.idreserva]
        );

      } catch (error) {
        console.error(`❌ [CRON] Error procesando reserva ${reserva.idreserva}:`, error);
      }
    }

    console.log(`✅ [CRON] Recordatorios enviados: ${reservasProximas.rows.length}`);

  } catch (error) {
    console.error('❌ [CRON] Error enviando recordatorios:', error);
  }
};

/**
 * Tarea para crear noticias automáticas periódicas
 * Se ejecuta cada hora para crear recordatorios de check-in y noticias urgentes
 */
const crearNoticiasPeriodicasJob = async () => {
  try {
    console.log('📰 [CRON] Iniciando creación periódica de noticias...');
    
    const resultados = await ejecutarCreacionPeriodicaNoticias();
    
    if (resultados.success !== false) {
      console.log('✅ [CRON] Noticias creadas exitosamente:', resultados);
    } else {
      console.error('❌ [CRON] Error en creación de noticias:', resultados.error);
    }
    
  } catch (error) {
    console.error('❌ [CRON] Error ejecutando creación de noticias:', error);
  }
};

/**
 * Inicializar tareas programadas
 */
const inicializarCronJobs = () => {
  console.log('🚀 Inicializando tareas programadas...');

  // Expirar reservas cada 5 minutos
  cron.schedule('*/5 * * * *', () => {
    console.log('\n⏰ [CRON] Iniciando tarea: Expirar reservas vencidas');
    expirarReservasVencidas();
  });

  // Enviar recordatorios cada 30 minutos
  cron.schedule('*/30 * * * *', () => {
    console.log('\n⏰ [CRON] Iniciando tarea: Enviar recordatorios');
    enviarRecordatoriosReservas();
  });

  // Crear noticias automáticas cada hora
  cron.schedule('0 * * * *', () => {
    console.log('\n📰 [CRON] Iniciando tarea: Crear noticias automáticas');
    crearNoticiasPeriodicasJob();
  });

  // Ejecutar inmediatamente al iniciar
  console.log('▶️ Ejecutando tareas iniciales...');
  expirarReservasVencidas();
  enviarRecordatoriosReservas();
  crearNoticiasPeriodicasJob(); // Ejecutar también las noticias al inicio

  console.log('✅ Tareas programadas inicializadas correctamente');
  console.log('   - Expiración de reservas: cada 5 minutos');
  console.log('   - Recordatorios: cada 30 minutos');
  console.log('   - Creación de noticias: cada hora');
};

export {
  inicializarCronJobs,
  expirarReservasVencidas,
  enviarRecordatoriosReservas,
  crearNoticiasPeriodicasJob
};
