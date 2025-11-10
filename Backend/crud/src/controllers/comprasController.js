import pool from '../database.js';
import { createTransport } from 'nodemailer';

// Configurar transporter de email (ajusta según tu servicio)
const transporter = createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'tu-email@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'tu-password'
  }
});

// Generar código único de compra
function generateCompraCode() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `CMP-${timestamp}-${random}`;
}

// Asignar asientos automáticamente
async function asignarAsientos(idvuelo, cantidad, clase) {
  try {
    console.log(`🎫 Asignando ${cantidad} asientos de clase ${clase} para vuelo ${idvuelo}`);
    
    // Obtener asientos disponibles
    const asientosDisponibles = await pool.query(`
      SELECT numerosilla 
      FROM asientos 
      WHERE idvuelo = $1 AND clase = $2 AND estado = 'disponible'
      ORDER BY numerosilla
      LIMIT $3
    `, [idvuelo, clase, cantidad]);

    if (asientosDisponibles.rows.length < cantidad) {
      throw new Error('No hay suficientes asientos disponibles');
    }

    return asientosDisponibles.rows.map(row => row.numerosilla);
  } catch (error) {
    console.error('❌ Error asignando asientos:', error);
    throw error;
  }
}

// Enviar email de confirmación
async function enviarEmailConfirmacion(compra, viajeros, vuelo, asientos) {
  try {
    console.log('📧 Enviando emails de confirmación...');
    
    for (let i = 0; i < viajeros.length; i++) {
      const viajero = viajeros[i];
      const mailOptions = {
        from: process.env.EMAIL_USER || 'noreply@vuelavuela.com',
        to: viajero.correo,
        subject: `Confirmación de vuelo - ${compra.codigocompra}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1e40af;">¡Tu vuelo está confirmado! ✈️</h2>
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Código de compra:</strong> ${compra.codigocompra}</p>
              <p><strong>Pasajero:</strong> ${viajero.nombres} ${viajero.apellidos}</p>
              <p><strong>Documento:</strong> ${viajero.documento}</p>
              <p><strong>Asiento:</strong> ${asientos[i]}</p>
              <p><strong>Clase:</strong> ${viajero.clase === 'economica' ? 'Económica' : 'Primera Clase'}</p>
            </div>
            <div style="background: #e0f2fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #0369a1;">Detalles del Vuelo</h3>
              <p><strong>Origen:</strong> ${vuelo.origen}</p>
              <p><strong>Destino:</strong> ${vuelo.destino}</p>
              <p><strong>Fecha:</strong> ${new Date(vuelo.fechasalida).toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p><strong>Hora de salida:</strong> ${vuelo.horasalida}</p>
              <p><strong>Duración:</strong> ${vuelo.duracion} minutos</p>
            </div>
            <div style="margin-top: 20px; padding: 15px; background: #fef3c7; border-radius: 8px;">
              <p style="margin: 0;"><strong>⚠️ Importante:</strong> Recuerda hacer check-in 24 horas antes de tu vuelo.</p>
            </div>
            <div style="margin-top: 20px; color: #6b7280; font-size: 12px;">
              <p>Contacto de emergencia: ${viajero.nombrecontacto} - ${viajero.telefonocontacto}</p>
            </div>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
      console.log(`✅ Email enviado a ${viajero.correo}`);
    }
  } catch (error) {
    console.error('❌ Error enviando emails:', error);
    // No lanzar error para no bloquear la compra
  }
}

// Crear una compra
export const crearCompra = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const {
      idcliente,
      idvuelo,
      totalpagado,
      metodopago,
      viajeros,
      clase
    } = req.body;

    console.log('💳 === INICIANDO CREACIÓN DE COMPRA ===');
    console.log('📦 Datos recibidos:', { idcliente, idvuelo, totalpagado, metodopago, viajeros: viajeros?.length, clase });

    // Validaciones básicas
    if (!idcliente || !idvuelo || !totalpagado || !metodopago || !viajeros || !clase) {
      throw new Error('Faltan datos requeridos');
    }

    if (viajeros.length === 0 || viajeros.length > 5) {
      throw new Error('Debe haber entre 1 y 5 viajeros');
    }

    // 1. Verificar disponibilidad de asientos
    const vueloResult = await client.query(
      'SELECT * FROM vuelo WHERE idvuelo = $1',
      [idvuelo]
    );

    if (vueloResult.rows.length === 0) {
      throw new Error('Vuelo no encontrado');
    }

    const vuelo = vueloResult.rows[0];

    if (vuelo.asientosdisponibles < viajeros.length) {
      throw new Error('No hay suficientes asientos disponibles');
    }

    // 2. Validar que el cliente no esté duplicado en el vuelo
    const duplicadoCheck = await client.query(`
      SELECT c.idcompra 
      FROM compra c
      INNER JOIN viajeros_compra vc ON c.idcompra = vc.idcompra
      WHERE c.idvuelo = $1 AND vc.documento = $2 AND c.estado = 'confirmada'
    `, [idvuelo, viajeros[0].documento]);

    if (duplicadoCheck.rows.length > 0) {
      throw new Error('Ya existe una compra para este cliente en este vuelo');
    }

    // 3. Validar y obtener información de la tarjeta
    const tarjetaResult = await client.query(
      'SELECT * FROM metodopago WHERE idmetodo = $1 AND idcliente = $2',
      [metodopago, idcliente]
    );

    if (tarjetaResult.rows.length === 0) {
      throw new Error('Método de pago no encontrado');
    }

    const tarjeta = tarjetaResult.rows[0];
    const saldoActual = parseFloat(tarjeta.saldo) || 0;

    if (saldoActual < totalpagado) {
      throw new Error('Saldo insuficiente en la tarjeta');
    }

    // 4. Descontar saldo de la tarjeta
    const nuevoSaldo = saldoActual - totalpagado;
    await client.query(
      'UPDATE metodopago SET saldo = $1 WHERE idmetodo = $2',
      [nuevoSaldo, metodopago]
    );

    console.log(`💰 Saldo descontado: $${totalpagado}. Nuevo saldo: $${nuevoSaldo}`);

    // 5. Asignar asientos
    const asientos = await asignarAsientos(idvuelo, viajeros.length, clase);

    // 6. Generar código de compra
    const codigocompra = generateCompraCode();
    const fechacompra = new Date().toISOString();
    const referenciapago = `REF-${Date.now()}`;

    // 7. Crear la compra
    const compraResult = await client.query(`
      INSERT INTO compra (idcliente, idvuelo, fechacompra, totalpagado, estado, metodopago, referenciapago, codigocompra)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [idcliente, idvuelo, fechacompra, totalpagado, 'confirmada', metodopago.toString(), referenciapago, codigocompra]);

    const compra = compraResult.rows[0];
    console.log('✅ Compra creada:', compra.idcompra);

    // 8. Guardar información de viajeros y actualizar asientos
    for (let i = 0; i < viajeros.length; i++) {
      const viajero = viajeros[i];
      
      // Guardar viajero
      await client.query(`
        INSERT INTO viajeros_compra (
          idcompra, documento, nombres, apellidos, fechanacimiento, 
          genero, telefono, correo, nombrecontacto, telefonocontacto, 
          numerosilla, clase
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      `, [
        compra.idcompra,
        viajero.documento,
        viajero.nombres,
        viajero.apellidos,
        viajero.fechaNacimiento,
        viajero.genero,
        viajero.telefono,
        viajero.correo,
        viajero.nombreContacto,
        viajero.telefonoContacto,
        asientos[i],
        clase
      ]);

      // Actualizar estado del asiento
      await client.query(`
        UPDATE asientos 
        SET estado = 'ocupado', idcompra = $1 
        WHERE idvuelo = $2 AND numerosilla = $3
      `, [compra.idcompra, idvuelo, asientos[i]]);
    }

    // 9. Reducir asientos disponibles del vuelo
    await client.query(
      'UPDATE vuelo SET asientosdisponibles = asientosdisponibles - $1 WHERE idvuelo = $2',
      [viajeros.length, idvuelo]
    );

    await client.query('COMMIT');
    console.log('✅ Transacción completada exitosamente');

    // 10. Enviar emails (fuera de la transacción)
    enviarEmailConfirmacion(compra, viajeros, vuelo, asientos).catch(err => 
      console.error('Error enviando emails:', err)
    );

    res.status(201).json({
      success: true,
      message: 'Compra realizada exitosamente',
      compra: {
        idcompra: compra.idcompra,
        codigocompra: compra.codigocompra,
        totalpagado: compra.totalpagado,
        fechacompra: compra.fechacompra
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error en crearCompra:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Error al procesar la compra'
    });
  } finally {
    client.release();
  }
};

// Obtener compras de un cliente
export const getComprasByCliente = async (req, res) => {
  try {
    const { idcliente } = req.params;

    const result = await pool.query(`
      SELECT 
        c.*,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        v.fechallegada,
        v.horallegada,
        v.duracion
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      WHERE c.idcliente = $1
      ORDER BY c.fechacompra DESC
    `, [idcliente]);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error obteniendo compras:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener compras'
    });
  }
};

// Cancelar una compra
export const cancelarCompra = async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { idcompra } = req.params;

    // Obtener información de la compra
    const compraResult = await client.query(`
      SELECT c.*, v.fechasalida, v.horasalida
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      WHERE c.idcompra = $1
    `, [idcompra]);

    if (compraResult.rows.length === 0) {
      throw new Error('Compra no encontrada');
    }

    const compra = compraResult.rows[0];

    // Verificar que la compra esté confirmada
    if (compra.estado !== 'confirmada') {
      throw new Error('Solo se pueden cancelar compras confirmadas');
    }

    // Verificar que falte más de 1 hora para el vuelo
    const fechaHoraVuelo = new Date(`${compra.fechasalida}T${compra.horasalida}`);
    const horasRestantes = (fechaHoraVuelo - new Date()) / (1000 * 60 * 60);

    if (horasRestantes < 1) {
      throw new Error('No se puede cancelar. Debe ser al menos 1 hora antes del vuelo');
    }

    // Obtener viajeros
    const viajerosResult = await client.query(
      'SELECT * FROM viajeros_compra WHERE idcompra = $1',
      [idcompra]
    );

    const viajeros = viajerosResult.rows;

    // Actualizar estado de la compra
    await client.query(
      'UPDATE compra SET estado = $1 WHERE idcompra = $2',
      ['cancelada', idcompra]
    );

    // Liberar asientos
    await client.query(
      'UPDATE asientos SET estado = $1, idcompra = NULL WHERE idcompra = $2',
      ['disponible', idcompra]
    );

    // Devolver asientos al vuelo
    await client.query(
      'UPDATE vuelo SET asientosdisponibles = asientosdisponibles + $1 WHERE idvuelo = $2',
      [viajeros.length, compra.idvuelo]
    );

    // Reembolsar saldo a la tarjeta
    await client.query(
      'UPDATE metodopago SET saldo = saldo + $1 WHERE idmetodo = $2',
      [compra.totalpagado, parseInt(compra.metodopago)]
    );

    await client.query('COMMIT');

    // Enviar emails de cancelación
    for (const viajero of viajeros) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER || 'noreply@vuelavuela.com',
          to: viajero.correo,
          subject: `Cancelación de vuelo - ${compra.codigocompra}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #dc2626;">Vuelo Cancelado</h2>
              <p>Hola ${viajero.nombres} ${viajero.apellidos},</p>
              <p>Tu vuelo con código <strong>${compra.codigocompra}</strong> ha sido cancelado exitosamente.</p>
              <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p><strong>Monto a reembolsar:</strong> $${compra.totalpagado.toLocaleString('es-CO')} COP</p>
                <p><strong>Tiempo estimado:</strong> 5-7 días hábiles</p>
              </div>
              <p>Gracias por usar VuelaVuela.</p>
            </div>
          `
        });
      } catch (emailError) {
        console.error('Error enviando email de cancelación:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Compra cancelada exitosamente. El reembolso será procesado.'
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error cancelando compra:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Error al cancelar la compra'
    });
  } finally {
    client.release();
  }
};
