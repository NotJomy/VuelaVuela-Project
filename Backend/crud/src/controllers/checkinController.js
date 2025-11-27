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

// Verificar si ya se realizó check-in para un vuelo (verificando si existe tiquete)
// Nota: idcliente en este contexto puede ser el idviajero o el idcliente del usuario
// La función buscará en ambas tablas de viajeros para encontrar si existe un tiquete
export const verificarCheckinRealizado = async (req, res) => {
  try {
    const { idvuelo, idcliente } = req.params;

    console.log(`🔍 Verificando check-in (tiquete) para vuelo: ${idvuelo}, parámetro: ${idcliente}`);

    // Primero intentar como idviajero directo en tiquete
    let result = await pool.query(
      `SELECT * FROM tiquete 
       WHERE idvuelo = $1 AND idcliente = $2
       ORDER BY fechaemision DESC
       LIMIT 1`,
      [idvuelo, idcliente]
    );

    // Si no se encuentra, buscar en viajeros_compra y viajeros_reserva
    // asociados a compras/reservas del cliente
    if (result.rows.length === 0) {
      result = await pool.query(
        `SELECT t.* FROM tiquete t
         WHERE t.idvuelo = $1 
         AND (
           t.idcliente IN (
             SELECT vc.idviajero FROM viajeros_compra vc
             INNER JOIN compra c ON vc.idcompra = c.idcompra
             WHERE c.idcliente = $2
           )
           OR
           t.idcliente IN (
             SELECT vr.idviajero FROM viajeros_reserva vr
             INNER JOIN reserva r ON vr.idreserva = r.idreserva
             WHERE r.idcliente = $2
           )
         )
         ORDER BY t.fechaemision DESC
         LIMIT 1`,
        [idvuelo, idcliente]
      );
    }

    const checkinRealizado = result.rows.length > 0;
    console.log(`✅ Resultado verificación: ${checkinRealizado ? 'Ya existe tiquete (check-in realizado)' : 'No existe tiquete'}`);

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

// Registrar check-in completo - CREA EL TIQUETE al completar el check-in
export const registrarCheckin = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    const {
      idcompra,
      idreserva,
      idcliente,
      idvuelo,
      asiento, // Asiento seleccionado
      documento,
      datosVuelo,
      maleta = false // Indica si el cliente compró maleta adicional en equipaje
    } = req.body;

    console.log('📝 Datos recibidos para check-in:', { 
      idcompra, 
      idreserva, 
      idcliente, 
      idvuelo, 
      asiento, 
      documento,
      maleta 
    });

    // Validar que tenga al menos idcompra o idreserva
    if (!idcompra && !idreserva) {
      throw new Error('Debe proporcionar idcompra o idreserva');
    }

    // Validar datos requeridos
    if (!idvuelo || !asiento || !documento) {
      throw new Error('Faltan datos requeridos: idvuelo, asiento o documento');
    }

    console.log('🔍 Buscando información del viajero...');
    console.log('📋 Parámetros de búsqueda:', {
      idcompra,
      documento,
      idvuelo
    });

    // Buscar el viajero en viajeros_compra
    const viajeroQuery = `
      SELECT idviajero, correo, nombres, apellidos, documento, numerosilla 
      FROM viajeros_compra 
      WHERE idcompra = $1
    `;
    const viajeroParams = [idcompra];
    console.log('🔍 Buscando en viajeros_compra con idcompra:', idcompra);

    const viajeroResult = await client.query(viajeroQuery, viajeroParams);

    console.log(`📊 Viajeros encontrados: ${viajeroResult.rows.length}`);
    
    if (viajeroResult.rows.length === 0) {
      throw new Error('No se encontraron viajeros para esta compra/reserva');
    }

    // Si hay múltiples viajeros, intentar encontrar por documento
    let viajero;
    if (viajeroResult.rows.length === 1) {
      viajero = viajeroResult.rows[0];
      console.log('✅ Un solo viajero encontrado, usando ese');
    } else {
      // Buscar por documento si se proporcionó
      if (documento) {
        viajero = viajeroResult.rows.find(v => v.documento === documento);
        if (!viajero) {
          console.log('⚠️ No se encontró viajero con documento exacto, intentando buscar por similitud');
          // Intentar encontrar por similitud (quitar espacios, guiones, etc)
          const documentoLimpio = documento.replace(/[-\s]/g, '');
          viajero = viajeroResult.rows.find(v => 
            v.documento.replace(/[-\s]/g, '') === documentoLimpio
          );
        }
      }
      
      // Si aún no se encuentra, usar el primer viajero que coincida con el asiento
      if (!viajero && asiento) {
        viajero = viajeroResult.rows.find(v => v.numerosilla === asiento);
        console.log('🔍 Buscando por asiento:', asiento);
      }

      // Si todavía no se encuentra, usar el primer viajero
      if (!viajero) {
        viajero = viajeroResult.rows[0];
        console.log('⚠️ Usando el primer viajero por defecto');
      }
    }

    if (!viajero) {
      console.log('❌ Viajeros disponibles:', viajeroResult.rows.map(v => ({
        documento: v.documento,
        nombres: v.nombres,
        numerosilla: v.numerosilla
      })));
      throw new Error(`No se encontró el viajero. Documento buscado: ${documento}`);
    }
    const idviajero = viajero.idviajero; // Este será el idcliente del tiquete
    const correoViajero = viajero.correo;
    const nombreViajero = `${viajero.nombres} ${viajero.apellidos}`;
    
    console.log(`✅ Viajero encontrado: ${nombreViajero}`);
    console.log(`📧 Email del viajero: ${correoViajero}`);
    console.log(`🆔 ID viajero: ${idviajero}`);

    // Verificar si ya existe tiquete para este vuelo y viajero
    const tiqueteExistente = await client.query(
      `SELECT * FROM tiquete WHERE idvuelo = $1 AND idcliente = $2`,
      [idvuelo, idviajero]
    );

    if (tiqueteExistente.rows.length > 0) {
      await client.query('ROLLBACK');
      console.log('⚠️ Ya existe tiquete para este vuelo y viajero');
      return res.status(400).json({
        success: false,
        error: 'El check-in ya fue realizado para este pasajero en este vuelo. El pase de abordar fue enviado previamente al correo electrónico registrado.'
      });
    }

    // Generar código único para el tiquete
    // Generar un código de tiquete único pero corto (máximo 20 caracteres)
    // Formato: TKT-XXXXX-YYYYY (20 caracteres exactos)
    // Usar los últimos 5 dígitos del timestamp + 5 caracteres aleatorios
    const timestamp = Date.now().toString().slice(-5); // Últimos 5 dígitos
    const random = Math.random().toString(36).substr(2, 5).toUpperCase(); // 5 caracteres aleatorios
    const codigoTiquete = `TKT-${timestamp}-${random}`;
    
    console.log('🎫 Código de tiquete generado:', codigoTiquete, `(longitud: ${codigoTiquete.length})`);

    // CREAR EL TIQUETE
    console.log('🎫 Creando tiquete...');
    const tiqueteQuery = `
      INSERT INTO tiquete (
        idcompra, 
        idreserva, 
        idvuelo, 
        idcliente, 
        codigotiquete,
        asiento,
        maleta
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const tiqueteParams = [
      idcompra || null,
      idreserva || null,
      idvuelo,
      idviajero, // Usar idviajero en lugar de idcliente
      codigoTiquete,
      asiento,
      maleta
    ];

    const tiqueteResult = await client.query(tiqueteQuery, tiqueteParams);
    const tiqueteCreado = tiqueteResult.rows[0];
    
    console.log(`✅ Tiquete creado exitosamente: ID ${tiqueteCreado.idtiquete}, Código: ${tiqueteCreado.codigotiquete}`);

    // Generar PDF del pase de abordar
    const datosCheckin = {
      codigoVuelo: datosVuelo.codigoVuelo || 'N/A',
      origen: datosVuelo.origen || 'N/A',
      destino: datosVuelo.destino || 'N/A',
      fecha: datosVuelo.fecha || new Date().toLocaleDateString('es-CO'),
      horaSalida: datosVuelo.horaSalida || 'N/A',
      nombrePasajero: datosVuelo.nombrePasajero || nombreViajero, // Usar nombreViajero
      documento: documento,
      asiento: asiento,
      clase: datosVuelo.clase || 'Económica',
      codigoCompra: datosVuelo.codigoCompra || null,
      codigoReserva: datosVuelo.codigoReserva || null,
      fechaCheckin: tiqueteCreado.fechaemision || new Date()
    };

    const pdfBuffer = await generarPDFPaseAbordar(datosCheckin);

    // Enviar PDF por correo del viajero
    const correoEnviado = await enviarPDFPorCorreo(correoViajero, pdfBuffer, datosCheckin); // Usar correoViajero

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Check-in registrado exitosamente. Tiquete creado.',
      data: {
        idtiquete: tiqueteCreado.idtiquete,
        codigotiquete: tiqueteCreado.codigotiquete,
        asiento: tiqueteCreado.asiento,
        maleta: tiqueteCreado.maleta,
        pdfenviado: correoEnviado,
        pdf: Buffer.from(pdfBuffer).toString('base64')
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

// Obtener historial de tiquetes (check-ins realizados) de un cliente
// Busca todos los tiquetes de los viajeros asociados a las compras/reservas del cliente
export const obtenerCheckinsCliente = async (req, res) => {
  try {
    const { idcliente } = req.params;

    const result = await pool.query(
      `SELECT DISTINCT
        t.*,
        v.codigovuelo,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        COALESCE(vc.nombres, vr.nombres) as nombres_viajero,
        COALESCE(vc.apellidos, vr.apellidos) as apellidos_viajero,
        COALESCE(vc.correo, vr.correo) as correo_viajero
       FROM tiquete t
       INNER JOIN vuelo v ON t.idvuelo = v.idvuelo
       LEFT JOIN viajeros_compra vc ON t.idcliente = vc.idviajero
       LEFT JOIN compra c ON vc.idcompra = c.idcompra
       LEFT JOIN viajeros_reserva vr ON t.idcliente = vr.idviajero
       LEFT JOIN reserva r ON vr.idreserva = r.idreserva
       WHERE c.idcliente = $1 OR r.idcliente = $1
       ORDER BY t.fechaemision DESC`,
      [idcliente]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error obteniendo tiquetes:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener el historial de tiquetes'
    });
  }
};

export default {
  verificarCheckinRealizado,
  registrarCheckin,
  obtenerCheckinsCliente
};
