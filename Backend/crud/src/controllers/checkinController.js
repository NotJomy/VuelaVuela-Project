import pool from '../database.js';
import nodemailer from 'nodemailer';
import PDFDocument from 'pdfkit';

// Configurar transporter de correo (usar las mismas credenciales que en tu sistema)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'tu-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'tu-contraseña-app'
  }
});

// Verificar si ya se realizó check-in para un vuelo
export const verificarCheckinRealizado = async (req, res) => {
  try {
    const { idvuelo, idcliente } = req.params;

    console.log(`🔍 Verificando check-in para vuelo: ${idvuelo}, cliente: ${idcliente}`);

    // Buscar si existe algún check-in para este vuelo y cliente a través de la tabla tiquete
    const result = await pool.query(
      `SELECT c.* FROM checkin c
       INNER JOIN tiquete t ON c.idtiquete = t.idtiquete
       WHERE t.idvuelo = $1 AND c.idcliente = $2
       ORDER BY c.fechacheckin DESC
       LIMIT 1`,
      [idvuelo, idcliente]
    );

    const checkinRealizado = result.rows.length > 0;
    console.log(`✅ Resultado verificación: ${checkinRealizado ? 'Ya existe check-in' : 'No existe check-in'}`);

    res.json({
      success: true,
      checkinRealizado: checkinRealizado,
      data: result.rows[0] || null
    });
  } catch (error) {
    console.error('❌ Error verificando check-in:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({
      success: false,
      error: 'Error al verificar el check-in',
      details: error.message
    });
  }
};

// Generar PDF del pase de abordar usando PDFKit
const generarPDFPaseAbordar = async (datosCheckin) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];

    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc.rect(0, 0, doc.page.width, 80).fill('#1e40af');
    
    doc.fill('#ffffff')
       .fontSize(28)
       .font('Helvetica-Bold')
       .text('VuelaVuela', 0, 30, { align: 'center' });
    
    doc.fontSize(16)
       .text('Pase de Abordar', 0, 55, { align: 'center' });

    let yPos = 120;

    // Información del vuelo
    doc.fill('#000000')
       .fontSize(14)
       .font('Helvetica-Bold')
       .text('INFORMACIÓN DEL VUELO', 50, yPos);
    
    yPos += 25;
    doc.font('Helvetica').fontSize(11);
    doc.text(`Vuelo: ${datosCheckin.codigoVuelo}`, 50, yPos);
    yPos += 20;
    doc.text(`Origen: ${datosCheckin.origen}`, 50, yPos);
    yPos += 20;
    doc.text(`Destino: ${datosCheckin.destino}`, 50, yPos);
    yPos += 20;
    doc.text(`Fecha: ${datosCheckin.fecha}`, 50, yPos);
    yPos += 20;
    doc.text(`Hora de salida: ${datosCheckin.horaSalida}`, 50, yPos);
    yPos += 40;

    // Información del pasajero
    doc.font('Helvetica-Bold').fontSize(14);
    doc.text('INFORMACIÓN DEL PASAJERO', 50, yPos);
    yPos += 25;
    
    doc.font('Helvetica').fontSize(11);
    doc.text(`Nombre: ${datosCheckin.nombrePasajero}`, 50, yPos);
    yPos += 20;
    doc.text(`Documento: ${datosCheckin.documento}`, 50, yPos);
    yPos += 20;
    doc.text(`Asiento: ${datosCheckin.asiento}`, 50, yPos);
    yPos += 20;
    doc.text(`Clase: ${datosCheckin.clase}`, 50, yPos);
    yPos += 30;

    // Códigos
    if (datosCheckin.codigoCompra) {
      doc.text(`Código de compra: ${datosCheckin.codigoCompra}`, 50, yPos);
      yPos += 20;
    }
    if (datosCheckin.codigoReserva) {
      doc.text(`Código de reserva: ${datosCheckin.codigoReserva}`, 50, yPos);
      yPos += 20;
    }

    yPos += 20;
    doc.font('Helvetica-Bold');
    doc.text(`Check-in realizado: ${new Date(datosCheckin.fechaCheckin).toLocaleString('es-CO')}`, 50, yPos);
    yPos += 40;

    // Notas importantes
    doc.fontSize(12).text('IMPORTANTE:', 50, yPos);
    yPos += 20;
    
    doc.font('Helvetica').fontSize(10);
    doc.text('• Presentarse 2 horas antes para vuelos internacionales', 50, yPos);
    yPos += 15;
    doc.text('• Presentarse 1 hora antes para vuelos nacionales', 50, yPos);
    yPos += 15;
    doc.text('• Llevar documento de identidad válido', 50, yPos);
    yPos += 15;
    doc.text('• Revisar restricciones de equipaje', 50, yPos);

    // Footer
    doc.rect(0, doc.page.height - 40, doc.page.width, 40).fill('#1e40af');
    doc.fill('#ffffff')
       .fontSize(12)
       .text('¡Gracias por volar con VuelaVuela!', 0, doc.page.height - 25, { align: 'center' });

    doc.end();
  });
};

// Enviar PDF por correo
const enviarPDFPorCorreo = async (correoDestino, pdfBuffer, datosCheckin) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@vuelavuela.com',
      to: correoDestino,
      subject: `Pase de Abordar - Vuelo ${datosCheckin.codigoVuelo}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">VuelaVuela</h1>
            <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Tu pase de abordar está listo</p>
          </div>
          
          <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #1e40af; margin-top: 0;">¡Check-in completado!</h2>
            
            <p style="color: #475569; line-height: 1.6;">
              Hola <strong>${datosCheckin.nombrePasajero}</strong>,
            </p>
            
            <p style="color: #475569; line-height: 1.6;">
              Tu check-in ha sido completado exitosamente. Adjunto encontrarás tu pase de abordar en formato PDF.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
              <h3 style="color: #1e40af; margin-top: 0; font-size: 16px;">Detalles del vuelo:</h3>
              <p style="margin: 5px 0; color: #475569;"><strong>Vuelo:</strong> ${datosCheckin.codigoVuelo}</p>
              <p style="margin: 5px 0; color: #475569;"><strong>Ruta:</strong> ${datosCheckin.origen} → ${datosCheckin.destino}</p>
              <p style="margin: 5px 0; color: #475569;"><strong>Fecha:</strong> ${datosCheckin.fecha}</p>
              <p style="margin: 5px 0; color: #475569;"><strong>Hora de salida:</strong> ${datosCheckin.horaSalida}</p>
              <p style="margin: 5px 0; color: #475569;"><strong>Asiento:</strong> ${datosCheckin.asiento}</p>
              <p style="margin: 5px 0; color: #475569;"><strong>Clase:</strong> ${datosCheckin.clase}</p>
            </div>
            
            <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
              <h3 style="color: #92400e; margin-top: 0; font-size: 14px;">⚠️ Recordatorios importantes:</h3>
              <ul style="margin: 10px 0; padding-left: 20px; color: #78350f;">
                <li>Presentarse 2 horas antes para vuelos internacionales</li>
                <li>Presentarse 1 hora antes para vuelos nacionales</li>
                <li>Llevar documento de identidad válido</li>
                <li>Revisar restricciones de equipaje</li>
              </ul>
            </div>
            
            <p style="color: #475569; line-height: 1.6;">
              ¡Te deseamos un excelente viaje!
            </p>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
              <p style="color: #94a3b8; font-size: 12px; margin: 5px 0;">
                Este es un correo automático, por favor no responder.
              </p>
              <p style="color: #94a3b8; font-size: 12px; margin: 5px 0;">
                © ${new Date().getFullYear()} VuelaVuela. Todos los derechos reservados.
              </p>
            </div>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: `pase-abordar-${datosCheckin.codigoVuelo}-${datosCheckin.asiento}.pdf`,
          content: Buffer.from(pdfBuffer),
          contentType: 'application/pdf'
        }
      ]
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ PDF enviado exitosamente a ${correoDestino}`);
    return true;
  } catch (error) {
    console.error('❌ Error enviando correo:', error);
    return false;
  }
};

// Registrar check-in completo
export const registrarCheckin = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    const {
      idcompra,
      idreserva,
      idcliente,
      idvuelo,
      numerosilla,
      documento,
      datosVuelo
    } = req.body;

    console.log('📝 Datos recibidos para check-in:', { idcompra, idreserva, idcliente, idvuelo, numerosilla, documento });

    // Validar que tenga al menos idcompra o idreserva
    if (!idcompra && !idreserva) {
      throw new Error('Debe proporcionar idcompra o idreserva');
    }

    // Buscar el idtiquete correspondiente
    let tiqueteQuery;
    let tiqueteParams;
    
    if (idcompra) {
      tiqueteQuery = `SELECT idtiquete FROM tiquete WHERE idcompra = $1 AND idvuelo = $2 AND idcliente = $3 AND numerosilla = $4`;
      tiqueteParams = [idcompra, idvuelo, idcliente, numerosilla];
    } else {
      tiqueteQuery = `SELECT idtiquete FROM tiquete WHERE idreserva = $1 AND idvuelo = $2 AND idcliente = $3 AND numerosilla = $4`;
      tiqueteParams = [idreserva, idvuelo, idcliente, numerosilla];
    }

    const tiqueteResult = await client.query(tiqueteQuery, tiqueteParams);

    if (tiqueteResult.rows.length === 0) {
      throw new Error('No se encontró el tiquete correspondiente');
    }

    const idtiquete = tiqueteResult.rows[0].idtiquete;
    console.log(`🎫 Tiquete encontrado: ${idtiquete}`);

    // Obtener el email del cliente desde la base de datos
    const clienteResult = await client.query(
      'SELECT email FROM cliente WHERE idcliente = $1',
      [idcliente]
    );

    if (clienteResult.rows.length === 0) {
      throw new Error('Cliente no encontrado');
    }

    const correoCliente = clienteResult.rows[0].email;
    console.log(`📧 Email del cliente: ${correoCliente}`);

    // Verificar si ya existe check-in para este tiquete
    const checkExistente = await client.query(
      `SELECT * FROM checkin WHERE idtiquete = $1`,
      [idtiquete]
    );

    if (checkExistente.rows.length > 0) {
      await client.query('ROLLBACK');
      console.log('⚠️ Check-in ya existe para este tiquete');
      return res.status(400).json({
        success: false,
        error: 'Ya se ha realizado el check-in para este tiquete'
      });
    }

    // Registrar check-in en la base de datos
    console.log('💾 Insertando check-in en la base de datos...');
    const result = await client.query(
      `INSERT INTO checkin (idtiquete, idcliente, asientoasignado)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [idtiquete, idcliente, numerosilla]
    );

    console.log('✅ Check-in insertado correctamente');

    const checkinRegistrado = result.rows[0];

    // Generar PDF
    const datosCheckin = {
      codigoVuelo: datosVuelo.codigoVuelo,
      origen: datosVuelo.origen,
      destino: datosVuelo.destino,
      fecha: datosVuelo.fecha,
      horaSalida: datosVuelo.horaSalida,
      nombrePasajero: datosVuelo.nombrePasajero,
      documento: documento,
      asiento: numerosilla,
      clase: datosVuelo.clase,
      codigoCompra: datosVuelo.codigoCompra,
      codigoReserva: datosVuelo.codigoReserva,
      fechaCheckin: checkinRegistrado.fechacheckin
    };

    const pdfBuffer = await generarPDFPaseAbordar(datosCheckin);

    // Enviar PDF por correo del cliente
    const correoEnviado = await enviarPDFPorCorreo(correoCliente, pdfBuffer, datosCheckin);

    // Actualizar registro si el correo se envió exitosamente
    if (correoEnviado) {
      await client.query(
        'UPDATE checkin SET pdfenviado = true WHERE idcheckin = $1',
        [checkinRegistrado.idcheckin]
      );
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Check-in registrado exitosamente',
      data: {
        idcheckin: checkinRegistrado.idcheckin,
        pdfenviado: correoEnviado,
        pdf: Buffer.from(pdfBuffer).toString('base64') // Enviar PDF en base64 para descarga
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error registrando check-in:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error al registrar el check-in'
    });
  } finally {
    client.release();
  }
};

// Obtener historial de check-ins de un cliente
export const obtenerCheckinsCliente = async (req, res) => {
  try {
    const { idcliente } = req.params;

    const result = await pool.query(
      `SELECT 
        c.*,
        v.codigovuelo,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        t.numerosilla
       FROM checkin c
       INNER JOIN tiquete t ON c.idtiquete = t.idtiquete
       INNER JOIN vuelo v ON t.idvuelo = v.idvuelo
       WHERE c.idcliente = $1
       ORDER BY c.fechacheckin DESC`,
      [idcliente]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error obteniendo check-ins:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener el historial de check-ins'
    });
  }
};

export default {
  verificarCheckinRealizado,
  registrarCheckin,
  obtenerCheckinsCliente
};
