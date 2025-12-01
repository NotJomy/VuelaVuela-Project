import pool from '../database.js';
import { createTransport } from 'nodemailer';
import { crearNoticiaReserva, crearNoticiaCompra } from '../utils/newsCreator.js';

// Configurar transporter de email
const transporter = createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'tu-email@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'tu-password'
  }
});

// Generar código único de reserva (máx 20 caracteres)
function generateReservaCode() {
  const timestamp = Date.now().toString(36).toUpperCase().slice(-6);
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `RSV-${timestamp}${random}`;
}

// Función auxiliar para determinar si un asiento es premium
function esAsientoPremium(nombreAsiento, tipoVuelo) {
  const letra = nombreAsiento.charAt(0);
  const fila = parseInt(nombreAsiento.substring(1));
  
  if (tipoVuelo === 'nacional') {
    return fila <= 5;
  } else {
    if (fila <= 8) return true;
    if (fila === 9 && ['A', 'B'].includes(letra)) return true;
    return false;
  }
}

// Crear una reserva
export const crearReserva = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const {
      idcliente,
      idvuelo,
      viajeros,
      clase,
      totalreserva
    } = req.body;

    console.log('📅 === INICIANDO CREACIÓN DE RESERVA ===');
    console.log('📦 Datos recibidos:', { idcliente, idvuelo, viajeros: viajeros?.length, clase, totalreserva });

    // Validaciones básicas
    if (!idcliente || !idvuelo || !viajeros || !clase) {
      throw new Error('Faltan datos requeridos');
    }

    if (viajeros.length === 0 || viajeros.length > 5) {
      throw new Error('Debe haber entre 1 y 5 viajeros');
    }

    // 1. Verificar disponibilidad de asientos
    const vueloResult = await client.query(
      'SELECT * FROM Vuelo WHERE idVuelo = $1',
      [idvuelo]
    );

    if (vueloResult.rows.length === 0) {
      throw new Error('Vuelo no encontrado');
    }

    const vuelo = vueloResult.rows[0];

    // Contar asientos disponibles de la clase solicitada desde JSON
    const asientosJson = vuelo.asientos;
    const asientosDisponiblesCount = asientosJson ? asientosJson.filter(asiento => {
      if (asiento.estado !== 'disponible') return false;
      
      const esPremium = esAsientoPremium(asiento.nombre, vuelo.tipo);
      
      if (clase === 'economica') {
        return !esPremium;
      } else {
        return esPremium;
      }
    }).length : 0;

    if (asientosDisponiblesCount < viajeros.length) {
      throw new Error(`No hay suficientes asientos disponibles. Disponibles: ${asientosDisponiblesCount}, Solicitados: ${viajeros.length}`);
    }

    // 2. Validar que el cliente no esté duplicado en el vuelo
    const duplicadoCheck = await client.query(`
      SELECT r.idreserva 
      FROM reserva r
      INNER JOIN viajeros_reserva vr ON r.idreserva = vr.idreserva
      WHERE r.idvuelo = $1 AND vr.documento = $2 AND r.estado = 'pendiente'
    `, [idvuelo, viajeros[0].documento]);

    if (duplicadoCheck.rows.length > 0) {
      throw new Error('Ya existe una reserva activa para este cliente en este vuelo');
    }

    // 3. Asignar asientos temporalmente desde JSON
    const vueloAsientosResult = await client.query(
      'SELECT asientos, tipo FROM Vuelo WHERE idVuelo = $1',
      [idvuelo]
    );
    
    let asientosJsonActual = vueloAsientosResult.rows[0].asientos;
    const tipoVuelo = vueloAsientosResult.rows[0].tipo;
    
    if (!asientosJsonActual || !Array.isArray(asientosJsonActual)) {
      throw new Error('No hay información de asientos para este vuelo');
    }
    
    // Filtrar asientos disponibles de la clase solicitada
    const asientosDisponibles = asientosJsonActual.filter(asiento => {
      if (asiento.estado !== 'disponible') return false;
      
      const esPremium = esAsientoPremium(asiento.nombre, tipoVuelo);
      
      if (clase === 'economica') {
        return !esPremium;
      } else {
        return esPremium;
      }
    }).slice(0, viajeros.length);

    if (asientosDisponibles.length < viajeros.length) {
      throw new Error('No hay suficientes asientos disponibles');
    }

    const asientos = asientosDisponibles.map(asiento => asiento.nombre);

    // 4. Generar código y fechas
    const codigoreserva = generateReservaCode();
    // Usar timestamp local del servidor (ajustar zona horaria)
    
    // 5. Crear la reserva usando timestamp correcto
    const reservaResult = await client.query(`
      INSERT INTO reserva (idcliente, idvuelo, fechareserva, fechaexpiracion, estado, codigoreserva, totalreserva)
      VALUES ($1, $2, NOW() AT TIME ZONE 'America/Bogota', NOW() AT TIME ZONE 'America/Bogota' + INTERVAL '24 hours', $3, $4, $5)
      RETURNING *
    `, [idcliente, idvuelo, 'activa', codigoreserva, totalreserva || vuelo.costo]);

    const reserva = reservaResult.rows[0];
    console.log('✅ Reserva creada:', reserva.idreserva);

    // 6. Marcar asientos como reservados en el JSON
    let asientosJsonActualizado = [...asientosJsonActual];
    
    for (const asientoReservado of asientos) {
      const asientoIndex = asientosJsonActualizado.findIndex(a => a.nombre === asientoReservado);
      if (asientoIndex !== -1) {
        asientosJsonActualizado[asientoIndex].estado = 'reservado';
      }
    }
    
    // 7. Guardar información de viajeros
    for (let i = 0; i < viajeros.length; i++) {
      const viajero = viajeros[i];
      
      // Guardar viajero
      await client.query(`
        INSERT INTO viajeros_reserva (
          idreserva, documento, nombres, apellidos, fechanacimiento, 
          genero, telefono, correo, nombrecontacto, telefonocontacto, 
          numerosilla, clase
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      `, [
        reserva.idreserva,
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
    }

    // 8. Actualizar JSON de asientos
    await client.query(
      'UPDATE vuelo SET asientos = $1 WHERE idvuelo = $2',
      [JSON.stringify(asientosJsonActualizado), idvuelo]
    );

    await client.query('COMMIT');
    console.log('✅ Transacción de reserva completada');

    // 8. Enviar emails de confirmación de reserva
    for (let i = 0; i < viajeros.length; i++) {
      const viajero = viajeros[i];
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER || 'noreply@vuelavuela.com',
          to: viajero.correo,
          subject: `Reserva confirmada - ${codigoreserva}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #059669;">¡Tu reserva está confirmada! 📅</h2>
              <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0;"><strong>⏰ Importante:</strong> Tu reserva expira en 24 horas. Completa tu pago antes de: <strong>${new Date(reserva.fechaexpiracion).toLocaleString('es-CO')}</strong></p>
              </div>
              <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p><strong>Código de reserva:</strong> ${codigoreserva}</p>
                <p><strong>Pasajero:</strong> ${viajero.nombres} ${viajero.apellidos}</p>
                <p><strong>Documento:</strong> ${viajero.documento}</p>
                <p><strong>Asiento (temporal):</strong> ${asientos[i]}</p>
                <p><strong>Clase:</strong> ${clase === 'economica' ? 'Económica' : 'Primera Clase'}</p>
              </div>
              <div style="background: #e0f2fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #0369a1;">Detalles del Vuelo</h3>
                <p><strong>Origen:</strong> ${vuelo.origen}</p>
                <p><strong>Destino:</strong> ${vuelo.destino}</p>
                <p><strong>Fecha:</strong> ${new Date(vuelo.fechasalida).toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p><strong>Hora:</strong> ${vuelo.horasalida}</p>
              </div>
              <div style="text-align: center; margin-top: 30px;">
                <a href="http://localhost:3000/confirmar-reserva?idreserva=${reserva.idreserva}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">Completar Pago</a>
              </div>
            </div>
          `
        });
        console.log(`✅ Email de reserva enviado a ${viajero.correo}`);
      } catch (emailError) {
        console.error('Error enviando email:', emailError);
      }
    }

    // 9. Crear noticia automática de reserva creada (fuera de la transacción)
    crearNoticiaReserva(idcliente, reserva, vuelo, viajeros, asientos).catch(err => 
      console.error('Error creando noticia de reserva:', err)
    );

    res.status(201).json({
      success: true,
      message: 'Reserva creada exitosamente',
      reserva: {
        idreserva: reserva.idreserva,
        codigoreserva: reserva.codigoreserva,
        fechareserva: reserva.fechareserva,
        fechaexpiracion: reserva.fechaexpiracion
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error en crearReserva:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Error al procesar la reserva'
    });
  } finally {
    client.release();
  }
};

// Obtener reservas de un cliente
export const getReservasByCliente = async (req, res) => {
  try {
    const { idcliente } = req.params;

    const result = await pool.query(`
      SELECT 
        r.idreserva,
        r.idcliente,
        r.idvuelo,
        r.fechareserva,
        r.fechaexpiracion,
        r.estado,
        r.codigoreserva,
        CASE 
          WHEN r.totalreserva IS NOT NULL THEN r.totalreserva
          ELSE v.costo
        END as totalreserva,
        jsonb_build_object(
          'idvuelo', v.idvuelo,
          'origen', v.origen,
          'destino', v.destino,
          'fechasalida', v.fechasalida,
          'horasalida', v.horasalida,
          'fechallegada', v.fechallegada,
          'horallegada', v.horallegada,
          'duracion', v.duracion,
          'costo', v.costo,
          'tipo', v.tipo
        ) as vuelo
      FROM reserva r
      INNER JOIN vuelo v ON r.idvuelo = v.idvuelo
      WHERE r.idcliente = $1 
      ORDER BY r.fechareserva DESC
    `, [idcliente]);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error obteniendo reservas:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener reservas'
    });
  }
};

// Cancelar una reserva
export const cancelarReserva = async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { idreserva } = req.params;

    // Obtener información de la reserva
    const reservaResult = await client.query(
      'SELECT * FROM reserva WHERE idreserva = $1',
      [idreserva]
    );

    if (reservaResult.rows.length === 0) {
      throw new Error('Reserva no encontrada');
    }

    const reserva = reservaResult.rows[0];

    // Verificar que la reserva se puede cancelar (activa o pendiente)
    if (!['activa', 'pendiente'].includes(reserva.estado)) {
      throw new Error('Solo se pueden cancelar reservas activas o pendientes');
    }

    // Verificar que no haya expirado (máximo 24 horas)
    const horasTranscurridas = (new Date() - new Date(reserva.fechareserva)) / (1000 * 60 * 60);
    
    if (horasTranscurridas > 24) {
      throw new Error('La reserva ya expiró');
    }

    // Obtener viajeros
    const viajerosResult = await client.query(
      'SELECT * FROM viajeros_reserva WHERE idreserva = $1',
      [idreserva]
    );

    const viajeros = viajerosResult.rows;

    // Actualizar estado de la reserva
    await client.query(
      'UPDATE reserva SET estado = $1 WHERE idreserva = $2',
      ['cancelada', idreserva]
    );

    // Obtener asientos a liberar
    const asientosALiberar = viajeros.map(v => v.numerosilla).filter(a => a); // Filtrar valores nulos
    
    console.log(`🔓 Liberando ${asientosALiberar.length} asientos de la reserva ${idreserva}`);
    
    // Obtener JSON actual de asientos
    const vueloAsientosResult = await client.query(
      'SELECT asientos FROM Vuelo WHERE idVuelo = $1',
      [reserva.idvuelo]
    );
    
    let asientosJson = vueloAsientosResult.rows[0].asientos;
    
    if (!asientosJson || !Array.isArray(asientosJson)) {
      console.warn('⚠️ No se encontró información de asientos para liberar');
    } else {
      // Marcar asientos como disponibles en el JSON
      let asientosLiberados = 0;
      for (const asientoALiberar of asientosALiberar) {
        const asientoIndex = asientosJson.findIndex(a => a.nombre === asientoALiberar);
        if (asientoIndex !== -1) {
          asientosJson[asientoIndex].estado = 'disponible';
          asientosLiberados++;
          console.log(`✅ Asiento ${asientoALiberar} liberado`);
        } else {
          console.warn(`⚠️ Asiento ${asientoALiberar} no encontrado en el JSON`);
        }
      }
      
      console.log(`✅ Total asientos liberados: ${asientosLiberados}/${asientosALiberar.length}`);

      // Actualizar JSON de asientos
      await client.query(
        'UPDATE vuelo SET asientos = $1 WHERE idvuelo = $2',
        [JSON.stringify(asientosJson), reserva.idvuelo]
      );
    }

    await client.query('COMMIT');

    // Enviar emails de cancelación
    for (const viajero of viajeros) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER || 'noreply@vuelavuela.com',
          to: viajero.correo,
          subject: `Reserva cancelada - ${reserva.codigoreserva}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #dc2626;">Reserva Cancelada</h2>
              <p>Hola ${viajero.nombres} ${viajero.apellidos},</p>
              <p>Tu reserva con código <strong>${reserva.codigoreserva}</strong> ha sido cancelada exitosamente.</p>
              <p>No se realizó ningún cargo ya que era una reserva sin pago.</p>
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
      message: 'Reserva cancelada exitosamente'
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error cancelando reserva:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Error al cancelar la reserva'
    });
  } finally {
    client.release();
  }
};

// Confirmar una reserva (convertir a compra)
export const confirmarReserva = async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { idreserva } = req.params;
    const { idmetodopago } = req.body;

    console.log('✨ === CONFIRMANDO RESERVA ===');
    console.log('📦 Datos:', { idreserva, idmetodopago });

    if (!idmetodopago) {
      throw new Error('Método de pago es requerido');
    }

    // Obtener reserva
    const reservaResult = await client.query(`
      SELECT r.*, v.costo, v.fechasalida, v.horasalida
      FROM reserva r
      INNER JOIN vuelo v ON r.idvuelo = v.idvuelo
      WHERE r.idreserva = $1
    `, [idreserva]);

    if (reservaResult.rows.length === 0) {
      throw new Error('Reserva no encontrada');
    }

    const reserva = reservaResult.rows[0];

    if (reserva.estado !== 'pendiente' && reserva.estado !== 'activa') {
      throw new Error('La reserva no está disponible para confirmar. Estado actual: ' + reserva.estado);
    }

    // Verificar que no haya expirado
    if (new Date() > new Date(reserva.fechaexpiracion)) {
      throw new Error('La reserva ya expiró');
    }

    // Obtener viajeros
    const viajerosResult = await client.query(
      'SELECT * FROM viajeros_reserva WHERE idreserva = $1',
      [idreserva]
    );

    const viajeros = viajerosResult.rows;
    const cantidadViajeros = viajeros.length;

    // Calcular total a pagar basado en la clase
    let totalPagado = 0;
    for (const viajero of viajeros) {
      const costoBase = parseFloat(reserva.costo);
      totalPagado += viajero.clase === 'primera' ? costoBase * 1.5 : costoBase;
    }

    // Validar método de pago
    const tarjetaResult = await client.query(
      'SELECT * FROM metodopago WHERE idmetodo = $1 AND idcliente = $2',
      [idmetodopago, reserva.idcliente]
    );

    if (tarjetaResult.rows.length === 0) {
      throw new Error('Método de pago no encontrado');
    }

    const tarjeta = tarjetaResult.rows[0];
    const saldoActual = parseFloat(tarjeta.saldo) || 0;

    if (saldoActual < totalPagado) {
      throw new Error('Saldo insuficiente');
    }

    // Descontar saldo
    await client.query(
      'UPDATE metodopago SET saldo = saldo - $1 WHERE idmetodo = $2',
      [totalPagado, idmetodopago]
    );

    // Crear la compra
    const codigocompra = `CMP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const referenciapago = `REF-${Date.now().toString().slice(-8)}`;

    const compraResult = await client.query(`
      INSERT INTO compra (idcliente, idvuelo, fechacompra, totalpagado, estado, metodopago, referenciapago, codigocompra)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [reserva.idcliente, reserva.idvuelo, new Date().toISOString(), totalPagado, 'completada', idmetodopago.toString(), referenciapago, codigocompra]);

    const compra = compraResult.rows[0];

    // Obtener asientos de la reserva y cambiar a ocupados
    const asientosReservados = viajeros.map(v => v.numerosilla);
    
    // Obtener JSON actual de asientos
    const vueloAsientosResult = await client.query(
      'SELECT asientos FROM Vuelo WHERE idVuelo = $1',
      [reserva.idvuelo]
    );
    
    let asientosJson = vueloAsientosResult.rows[0].asientos;
    
    // Cambiar asientos de reservado a ocupado
    for (const asientoReservado of asientosReservados) {
      const asientoIndex = asientosJson.findIndex(a => a.nombre === asientoReservado);
      if (asientoIndex !== -1) {
        asientosJson[asientoIndex].estado = 'ocupado';
      }
    }
    
    // Actualizar JSON de asientos
    await client.query(
      'UPDATE vuelo SET asientos = $1 WHERE idvuelo = $2',
      [JSON.stringify(asientosJson), reserva.idvuelo]
    );
    
    // Copiar viajeros a viajeros_compra
    for (const viajero of viajeros) {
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
        viajero.fechanacimiento,
        viajero.genero,
        viajero.telefono,
        viajero.correo,
        viajero.nombrecontacto,
        viajero.telefonocontacto,
        viajero.numerosilla,
        viajero.clase
      ]);
    }

    // Marcar reserva como cancelada (ya fue procesada y convertida a compra)
    await client.query(
      'UPDATE reserva SET estado = $1 WHERE idreserva = $2',
      ['cancelada', idreserva]
    );

    await client.query('COMMIT');
    console.log('✅ Reserva confirmada y convertida a compra');

    // Enviar emails de confirmación
    const vueloResult = await pool.query('SELECT * FROM Vuelo WHERE idVuelo = $1', [reserva.idvuelo]);
    const vuelo = vueloResult.rows[0];

    for (const viajero of viajeros) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER || 'noreply@vuelavuela.com',
          to: viajero.correo,
          subject: `Pago confirmado - ${codigocompra}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #059669;">¡Tu pago ha sido confirmado! ✈️</h2>
              <div style="background: #d1fae5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0;">Tu reserva <strong>${reserva.codigoreserva}</strong> ahora es una compra confirmada.</p>
              </div>
              <div style="background: #f3f4f6; padding: 20px; border-radius: 8px;">
                <p><strong>Código de compra:</strong> ${codigocompra}</p>
                <p><strong>Pasajero:</strong> ${viajero.nombres} ${viajero.apellidos}</p>
                <p><strong>Asiento:</strong> ${viajero.numerosilla}</p>
                <p><strong>Monto pagado:</strong> $${totalPagado.toLocaleString('es-CO')} COP</p>
              </div>
              <p style="margin-top: 20px;">Buen viaje! ✈️</p>
            </div>
          `
        });
      } catch (emailError) {
        console.error('Error enviando email:', emailError);
      }
    }

    // Crear noticia automática de compra confirmada desde reserva (fuera de la transacción)
    const asientosParaNoticia = viajeros.map(v => v.numerosilla);
    crearNoticiaCompra(reserva.idcliente, compra, vuelo, viajeros, asientosParaNoticia).catch(err => 
      console.error('Error creando noticia de compra desde reserva:', err)
    );

    res.json({
      success: true,
      message: 'Reserva confirmada exitosamente',
      compra: {
        idcompra: compra.idcompra,
        codigocompra: compra.codigocompra,
        totalpagado: compra.totalpagado
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error confirmando reserva:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Error al confirmar la reserva'
    });
  } finally {
    client.release();
  }
};

// Buscar reserva por código (para check-in)
export const getReservaByCodigo = async (req, res) => {
  try {
    const { codigo } = req.params;
    console.log(`🔍 Buscando reserva por código: ${codigo}`);

    const query = `
      SELECT 
        r.*,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        v.fechallegada,
        v.horallegada,
        v.duracion,
        cl.nombre as cliente_nombre,
        cl.apellido as cliente_apellido,
        vr.documento,
        vr.nombres,
        vr.apellidos,
        vr.numerosilla,
        vr.clase,
        vr.telefono,
        vr.correo
      FROM reserva r
      INNER JOIN vuelo v ON r.idvuelo = v.idvuelo
      INNER JOIN cliente cl ON r.idcliente = cl.idcliente
      LEFT JOIN viajeros_reserva vr ON r.idreserva = vr.idreserva
      WHERE r.codigoreserva = $1 AND r.estado IN ('activa', 'pendiente')
    `;
    
    console.log('📝 Ejecutando query:', query);
    console.log('📊 Parámetros:', [codigo]);
    
    const result = await pool.query(query, [codigo]);

    console.log(`✅ Query ejecutado exitosamente. Filas encontradas: ${result.rows.length}`);
    
    if (result.rows.length === 0) {
      console.log('❌ No se encontró reserva con ese código');
      return res.status(404).json({
        success: false,
        message: 'No se encontró ninguna reserva activa con ese código'
      });
    }

    // Agrupar viajeros si hay múltiples
    const reserva = result.rows[0];
    console.log('📋 Datos de reserva encontrada:', reserva);
    
    const viajeros = result.rows.map(row => ({
      documento: row.documento,
      nombres: row.nombres,
      apellidos: row.apellidos,
      numerosilla: row.numerosilla,
      clase: row.clase,
      telefono: row.telefono,
      correo: row.correo
    })).filter(v => v.documento);

    // Verificar si la reserva ha expirado
    const fechaExpiracion = new Date(reserva.fechaexpiracion);
    const fechaActual = new Date();
    
    let checkInStatus = 'closed';
    let checkInWindow = 'Reserva debe ser confirmada con pago';
    
    if (fechaActual > fechaExpiracion) {
      checkInStatus = 'closed';
      checkInWindow = 'Reserva expirada';
    } else if (reserva.estado === 'pendiente') {
      checkInStatus = 'closed';
      checkInWindow = 'Pendiente de pago';
    }

    const responseData = {
      ...reserva,
      viajeros,
      checkInStatus,
      checkInWindow,
      flightNumber: `VV-${reserva.idvuelo}`,
      route: `${reserva.origen} → ${reserva.destino}`,
      aerolinea: 'VuelaVuela' // Valor por defecto ya que no está en la BD
    };
    
    console.log('✅ Enviando respuesta:', responseData);
    
    res.json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('❌ Error buscando reserva por código:', error);
    console.error('📊 Detalles del error:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      hint: error.hint,
      position: error.position
    });
    res.status(500).json({
      success: false,
      error: error.message || 'Error al buscar la reserva'
    });
  }
};

// Buscar reservas por documento (para check-in)
export const getReservasByDocumento = async (req, res) => {
  try {
    const { documento } = req.params;
    console.log(`🔍 Buscando cliente con DNI: ${documento}`);

    // Primero buscar el cliente por su cédula
    const clienteQuery = 'SELECT * FROM cliente WHERE cedula = $1';
    console.log('📝 Ejecutando query cliente:', clienteQuery, [documento]);
    
    const clienteResult = await pool.query(clienteQuery, [documento]);
    
    if (clienteResult.rows.length === 0) {
      console.log(`❌ No se encontró cliente con DNI: ${documento}`);
      return res.json({
        success: true,
        data: []
      });
    }

    const cliente = clienteResult.rows[0];
    console.log(`✅ Cliente encontrado: ${cliente.nombre} ${cliente.apellido} (ID: ${cliente.idcliente})`);

    // Buscar reservas activas del cliente
    const reservasQuery = `
      SELECT 
        r.*,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        v.fechallegada,
        v.horallegada,
        v.duracion,
        v.codigovuelo,
        cl.nombre as nombres,
        cl.apellido as apellidos,
        cl.cedula as documento
      FROM reserva r
      INNER JOIN vuelo v ON r.idvuelo = v.idvuelo
      INNER JOIN cliente cl ON r.idcliente = cl.idcliente
      WHERE r.idcliente = $1 AND r.estado IN ('activa', 'pendiente')
      ORDER BY r.fechareserva DESC
    `;
    
    console.log('📝 Ejecutando query reservas:', reservasQuery);
    console.log('📊 Parámetros:', [cliente.idcliente]);
    
    const result = await pool.query(reservasQuery, [cliente.idcliente]);

    console.log(`✅ Reservas encontradas: ${result.rows.length}`);

    const reservasConEstado = result.rows.map(reserva => {
      // Construir fecha y hora completa del vuelo para las reservas también
      const fechaVuelo = new Date(reserva.fechasalida);
      const horaVuelo = reserva.horasalida || '00:00';
      
      // Parsear hora y agregarla a la fecha
      const [horas, minutos] = horaVuelo.split(':').map(Number);
      fechaVuelo.setHours(horas, minutos, 0, 0);
      
      const fechaExpiracion = new Date(reserva.fechaexpiracion);
      const fechaActual = new Date();
      const horasHastaVuelo = (fechaVuelo.getTime() - fechaActual.getTime()) / (1000 * 60 * 60);
      
      console.log(`📅 Reserva ${reserva.codigoreserva}: Vuelo ${fechaVuelo.toLocaleString('es-CO')} (en ${horasHastaVuelo.toFixed(2)}h)`);
      
      let checkInStatus = 'closed';
      let checkInWindow = '';
      
      if (fechaActual > fechaExpiracion) {
        checkInStatus = 'closed';
        checkInWindow = 'Reserva expirada';
      } else if (reserva.estado === 'pendiente' || reserva.estado === 'activa') {
        checkInStatus = 'closed';
        checkInWindow = 'Debe completar el pago para hacer check-in';
      } else {
        checkInStatus = 'closed';
        checkInWindow = 'Debe completar el pago para hacer check-in';
      }

      return {
        ...reserva,
        checkInStatus,
        flightNumber: `VV-${reserva.idvuelo}`,
        numeroVuelo: reserva.codigovuelo,
        codigoVuelo: reserva.codigovuelo,
        route: `${reserva.origen} → ${reserva.destino}`,
        checkInWindow,
        numerosilla: null, // Las reservas no tienen asiento asignado aún
        clase: 'economica' // Valor por defecto
      };
    });

    console.log('✅ Enviando respuesta con reservas:', reservasConEstado);

    res.json({
      success: true,
      data: reservasConEstado
    });
  } catch (error) {
    console.error('❌ Error buscando reservas por documento:', error);
    console.error('📊 Detalles del error:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      hint: error.hint,
      position: error.position
    });
    res.status(500).json({
      success: false,
      error: error.message || 'Error al buscar reservas',
      details: error.message
    });
  }
};

// Verificar y actualizar reservas vencidas para un cliente
export const verificarReservasVencidas = async (req, res) => {
  const { idcliente } = req.params;
  
  try {
    console.log(`🕐 Verificando reservas vencidas para cliente: ${idcliente}`);
    
    // Calcular fecha límite (24 horas atrás)
    const fechaLimite = new Date();
    fechaLimite.setHours(fechaLimite.getHours() - 24);
    
    // Buscar reservas activas que ya vencieron
    const reservasVencidasQuery = `
      UPDATE reserva 
      SET estado = 'vencida'
      WHERE idcliente = $1 
        AND estado = 'activa' 
        AND fechareserva < $2
      RETURNING idreserva, codigoreserva, fechareserva;
    `;
    
    const result = await pool.query(reservasVencidasQuery, [idcliente, fechaLimite]);
    
    const reservasActualizadas = result.rows;
    
    if (reservasActualizadas.length > 0) {
      console.log(`✅ ${reservasActualizadas.length} reservas marcadas como vencidas:`, 
        reservasActualizadas.map(r => r.codigoreserva));
    } else {
      console.log('ℹ️ No se encontraron reservas vencidas');
    }
    
    res.json({
      success: true,
      message: `${reservasActualizadas.length} reservas actualizadas`,
      reservasActualizadas: reservasActualizadas.length,
      detalles: reservasActualizadas
    });
    
  } catch (error) {
    console.error('❌ Error verificando reservas vencidas:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
