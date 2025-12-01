import pool from '../database.js';
import { createTransport } from 'nodemailer';
import { crearNoticiaCompra } from '../utils/newsCreator.js';

// Configurar transporter de email (ajusta según tu servicio)
const transporter = createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'tu-email@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'tu-password'
  }
});

// Generar código único de compra (máx 20 caracteres)
function generateCompraCode() {
  const timestamp = Date.now().toString(36).toUpperCase().slice(-6);
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CMP-${timestamp}${random}`;
}

// Función auxiliar para determinar si un asiento es premium
function esAsientoPremium(nombreAsiento, tipoVuelo) {
  // Extraer letra y número del asiento (ej: "A1" -> letra: "A", fila: 1)
  const letra = nombreAsiento.charAt(0);
  const fila = parseInt(nombreAsiento.substring(1));
  
  if (tipoVuelo === 'nacional') {
    // Para vuelos nacionales: filas 1-7, solo columnas A, C, D, F son premium (25 asientos)
    // Económico: filas 8-28 (125 asientos)
    return fila <= 7 && ['A', 'C', 'D', 'F'].includes(letra);
  } else {
    // Para vuelos internacionales: filas 1-13, solo columnas A, C, D, F son premium (50 asientos)
    // Económico: filas 14-47 (200 asientos)
    return fila <= 13 && ['A', 'C', 'D', 'F'].includes(letra);
  }
}

// Asignar asientos automáticamente desde JSON
async function asignarAsientos(idvuelo, cantidad, clase, estadoAsiento = 'ocupado') {
  try {
    console.log(`🎫 Asignando ${cantidad} asientos de clase ${clase} (estado: ${estadoAsiento}) para vuelo ${idvuelo}`);
    
    // Obtener información del vuelo y sus asientos
    const vueloResult = await pool.query(
      'SELECT asientos, tipo FROM Vuelo WHERE idVuelo = $1',
      [idvuelo]
    );

    if (vueloResult.rows.length === 0) {
      throw new Error('Vuelo no encontrado');
    }

    const vuelo = vueloResult.rows[0];
    const asientosJson = vuelo.asientos;
    const tipoVuelo = vuelo.tipo;

    if (!asientosJson || !Array.isArray(asientosJson)) {
      throw new Error('No hay información de asientos para este vuelo');
    }

    console.log(`📋 Tipo de vuelo: ${tipoVuelo}, Clase solicitada: ${clase}`);

    // Filtrar asientos disponibles de la clase solicitada
    const asientosDisponibles = asientosJson.filter(asiento => {
      if (asiento.estado !== 'disponible') return false;
      
      const esPremium = esAsientoPremium(asiento.nombre, tipoVuelo);
      
      // Si solicita clase económica, solo asientos NO premium
      // Si solicita primera clase, solo asientos premium
      if (clase === 'economica') {
        return !esPremium;
      } else {
        return esPremium;
      }
    });

    console.log(`🔍 Asientos disponibles encontrados para clase ${clase}: ${asientosDisponibles.length}`);

    if (asientosDisponibles.length < cantidad) {
      throw new Error(`No hay suficientes asientos disponibles. Disponibles: ${asientosDisponibles.length}, Solicitados: ${cantidad}`);
    }

    // Seleccionar asientos aleatoriamente
    const asientosSeleccionados = [];
    const asientosDisponiblesCopia = [...asientosDisponibles];
    
    for (let i = 0; i < cantidad; i++) {
      const indiceAleatorio = Math.floor(Math.random() * asientosDisponiblesCopia.length);
      const asientoSeleccionado = asientosDisponiblesCopia.splice(indiceAleatorio, 1)[0];
      asientosSeleccionados.push(asientoSeleccionado.nombre);
    }

    // Actualizar el estado de los asientos en el JSON
    const nuevosAsientos = asientosJson.map(asiento => {
      if (asientosSeleccionados.includes(asiento.nombre)) {
        return { ...asiento, estado: estadoAsiento };
      }
      return asiento;
    });

    // Actualizar la base de datos con el nuevo JSON de asientos
    await pool.query(
      'UPDATE vuelo SET asientos = $1 WHERE idvuelo = $2',
      [JSON.stringify(nuevosAsientos), idvuelo]
    );

    console.log(`✅ Asientos asignados: ${asientosSeleccionados.join(', ')}`);
    return asientosSeleccionados;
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
      'SELECT * FROM Vuelo WHERE idVuelo = $1',
      [idvuelo]
    );

    if (vueloResult.rows.length === 0) {
      throw new Error('Vuelo no encontrado');
    }

    const vuelo = vueloResult.rows[0];
    const asientosJson = vuelo.asientos;

    // Contar asientos disponibles de la clase solicitada desde JSON
    const asientosDisponibles = asientosJson ? asientosJson.filter(asiento => {
      if (asiento.estado !== 'disponible') return false;
      
      const esPremium = esAsientoPremium(asiento.nombre, vuelo.tipo);
      
      if (clase === 'economica') {
        return !esPremium;
      } else {
        return esPremium;
      }
    }).length : 0;

    if (asientosDisponibles < viajeros.length) {
      throw new Error(`No hay suficientes asientos disponibles. Disponibles: ${asientosDisponibles}, Solicitados: ${viajeros.length}`);
    }

    // 2. Validar que el cliente no esté duplicado en el vuelo
    const duplicadoCheck = await client.query(`
      SELECT c.idcompra 
      FROM compra c
      INNER JOIN viajeros_compra vc ON c.idcompra = vc.idcompra
      WHERE c.idvuelo = $1 AND vc.documento = $2 AND c.estado = 'completada'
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

    // 5. Asignar asientos (ya actualiza el JSON en la base de datos)
    const asientos = await asignarAsientos(idvuelo, viajeros.length, clase, 'ocupado');
    
    console.log(`🎫 Asientos asignados para compra: ${asientos.join(', ')}`);

    // 6. Generar código de compra
    const codigocompra = generateCompraCode();
    const fechacompra = new Date().toISOString();
    const referenciapago = `REF-${Date.now().toString().slice(-8)}`;

    // 7. Crear la compra
    const compraResult = await client.query(`
      INSERT INTO compra (idcliente, idvuelo, fechacompra, totalpagado, estado, metodopago, referenciapago, codigocompra)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [idcliente, idvuelo, fechacompra, totalpagado, 'completada', metodopago.toString(), referenciapago, codigocompra]);

    const compra = compraResult.rows[0];
    console.log('✅ Compra creada:', compra.idcompra);

    // 9. Guardar información de viajeros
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
    }

    // 10. Los asientos ya fueron actualizados en la función asignarAsientos

    await client.query('COMMIT');
    console.log('✅ Transacción completada exitosamente');

    // 10. Enviar emails (fuera de la transacción)
    enviarEmailConfirmacion(compra, viajeros, vuelo, asientos).catch(err => 
      console.error('Error enviando emails:', err)
    );

    // 11. Crear noticia automática de compra confirmada (fuera de la transacción)
    crearNoticiaCompra(idcliente, compra, vuelo, viajeros, asientos).catch(err => 
      console.error('Error creando noticia de compra:', err)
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
        v.duracion,
        v.codigovuelo,
        COALESCE(
          json_agg(
            json_build_object(
              'documento', vc.documento,
              'nombres', vc.nombres,
              'apellidos', vc.apellidos,
              'numerosilla', vc.numerosilla,
              'clase', vc.clase,
              'asiento', vc.numerosilla
            )
          ) FILTER (WHERE vc.documento IS NOT NULL),
          '[]'::json
        ) as viajeros
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      LEFT JOIN viajeros_compra vc ON c.idcompra = vc.idcompra
      WHERE c.idcliente = $1
      GROUP BY c.idcompra, v.idvuelo
      ORDER BY c.fechacompra DESC
    `, [idcliente]);

    console.log('📊 Compras encontradas para cliente', idcliente, ':', result.rows.length);
    result.rows.forEach((compra, idx) => {
      console.log(`  Compra ${idx + 1}: ID ${compra.idcompra}, Viajeros:`, compra.viajeros);
    });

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

// Buscar compra por código (para check-in)
export const getCompraByCodigo = async (req, res) => {
  try {
    const { codigo } = req.params;

    const result = await pool.query(`
      SELECT 
        c.*,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        v.fechallegada,
        v.horallegada,
        v.duracion,
        v.codigovuelo,
        cl.nombre as cliente_nombre,
        cl.apellido as cliente_apellido,
        vc.documento,
        vc.nombres,
        vc.apellidos,
        vc.numerosilla,
        vc.clase,
        vc.telefono,
        vc.correo
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      INNER JOIN cliente cl ON c.idcliente = cl.idcliente
      LEFT JOIN viajeros_compra vc ON c.idcompra = vc.idcompra
      WHERE c.codigocompra = $1 AND c.estado = 'completada'
    `, [codigo]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No se encontró ninguna compra con ese código o la compra no está completada'
      });
    }

    // Agrupar viajeros si hay múltiples
    const compra = result.rows[0];
    const viajeros = result.rows.map(row => ({
      documento: row.documento,
      nombres: row.nombres,
      apellidos: row.apellidos,
      numerosilla: row.numerosilla,
      clase: row.clase,
      telefono: row.telefono,
      correo: row.correo
    })).filter(v => v.documento);

    // Calcular estado del check-in correctamente
    const fechaVuelo = new Date(compra.fechasalida);
    const horaVuelo = compra.horasalida || '00:00';
    
    // Parsear hora y agregarla a la fecha
    const [horas, minutos] = horaVuelo.split(':').map(Number);
    fechaVuelo.setHours(horas, minutos, 0, 0);
    
    const fechaActual = new Date();
    const horasHastaVuelo = (fechaVuelo.getTime() - fechaActual.getTime()) / (1000 * 60 * 60);
    
    console.log(`🔍 Compra ${codigo}: Vuelo ${fechaVuelo.toLocaleString('es-CO')} (en ${horasHastaVuelo.toFixed(2)}h)`);
    
    let checkInStatus = 'pending';
    let checkInWindow = '';
    
    if (horasHastaVuelo <= 24 && horasHastaVuelo > 0.5) {
      checkInStatus = 'available';
      checkInWindow = 'Check-in disponible';
    } else if (horasHastaVuelo <= 0.5 && horasHastaVuelo > 0) {
      checkInStatus = 'closed';
      checkInWindow = 'Check-in cerrado - Faltan menos de 30 minutos';
    } else if (horasHastaVuelo <= 0) {
      checkInStatus = 'closed';
      checkInWindow = 'Vuelo ya partió';
    } else {
      checkInStatus = 'pending';
      checkInWindow = `Check-in disponible en ${Math.ceil(horasHastaVuelo - 24)} horas`;
    }

    res.json({
      success: true,
      data: {
        ...compra,
        viajeros,
        checkInStatus,
        checkInWindow,
        flightNumber: compra.codigovuelo || `VV-${compra.idvuelo}`,
        numeroVuelo: compra.codigovuelo,
        codigoVuelo: compra.codigovuelo,
        route: `${compra.origen} → ${compra.destino}`,
        aerolinea: 'VuelaVuela' // Valor por defecto ya que no está en la BD
      }
    });
  } catch (error) {
    console.error('Error buscando compra por código:', error);
    res.status(500).json({
      success: false,
      error: 'Error al buscar la compra'
    });
  }
};

// Buscar compras por documento (DNI del cliente)
export const getComprasByDocumento = async (req, res) => {
  try {
    const { documento } = req.params;
    console.log(`🔍 Buscando cliente con DNI: ${documento}`);

    // Primero buscar el cliente por su cédula
    const clienteResult = await pool.query(
      'SELECT * FROM cliente WHERE cedula = $1', 
      [documento]
    );
    
    if (clienteResult.rows.length === 0) {
      console.log(`❌ No se encontró cliente con DNI: ${documento}`);
      return res.json({
        success: true,
        data: []
      });
    }

    const cliente = clienteResult.rows[0];
    console.log(`✅ Cliente encontrado: ${cliente.nombre} ${cliente.apellido} (ID: ${cliente.idcliente})`);

    // Buscar compras del cliente con información de viajeros
    const result = await pool.query(`
      SELECT 
        c.*,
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
        cl.cedula as documento,
        COALESCE(
          json_agg(
            json_build_object(
              'documento', vc.documento,
              'nombres', vc.nombres,
              'apellidos', vc.apellidos,
              'numerosilla', vc.numerosilla,
              'clase', vc.clase,
              'asiento', vc.numerosilla,
              'telefono', vc.telefono,
              'correo', vc.correo
            )
          ) FILTER (WHERE vc.documento IS NOT NULL),
          '[]'::json
        ) as viajeros
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      INNER JOIN cliente cl ON c.idcliente = cl.idcliente
      LEFT JOIN viajeros_compra vc ON c.idcompra = vc.idcompra
      WHERE c.idcliente = $1 AND c.estado = 'completada'
      GROUP BY c.idcompra, v.idvuelo, cl.nombre, cl.apellido, cl.cedula
      ORDER BY c.fechacompra DESC
    `, [cliente.idcliente]);

    console.log(`✅ Compras encontradas: ${result.rows.length}`);
    result.rows.forEach((compra, idx) => {
      console.log(`  Compra ${idx + 1}: ID ${compra.idcompra}, Viajeros:`, compra.viajeros);
    });

    const comprasConEstado = result.rows.map(compra => {
      // Construir fecha y hora completa del vuelo
      const fechaVuelo = new Date(compra.fechasalida);
      const horaVuelo = compra.horasalida || '00:00';
      
      // Parsear hora y agregarla a la fecha
      const [horas, minutos] = horaVuelo.split(':').map(Number);
      fechaVuelo.setHours(horas, minutos, 0, 0);
      
      const fechaActual = new Date();
      const horasHastaVuelo = (fechaVuelo.getTime() - fechaActual.getTime()) / (1000 * 60 * 60);
      
      console.log(`🕰️ Vuelo ${compra.idvuelo}: ${fechaVuelo.toLocaleString('es-CO')} (en ${horasHastaVuelo.toFixed(2)}h)`);
      
      // Determinar estado del check-in
      let checkInStatus = 'pending';
      let checkInWindow = '';
      
      if (horasHastaVuelo <= 24 && horasHastaVuelo > 0.5) {
        checkInStatus = 'available';
        checkInWindow = 'Check-in disponible';
      } else if (horasHastaVuelo <= 0.5 && horasHastaVuelo > 0) {
        checkInStatus = 'closed';
        checkInWindow = 'Check-in cerrado - Faltan menos de 30 minutos';
      } else if (horasHastaVuelo <= 0) {
        checkInStatus = 'closed';
        checkInWindow = 'Vuelo ya partió';
      } else {
        checkInStatus = 'pending';
        checkInWindow = `Check-in disponible en ${Math.ceil(horasHastaVuelo - 24)} horas`;
      }

      return {
        ...compra,
        checkInStatus,
        flightNumber: compra.codigovuelo || `VV-${compra.idvuelo}`,
        numeroVuelo: compra.codigovuelo,
        codigoVuelo: compra.codigovuelo,
        route: `${compra.origen} → ${compra.destino}`,
        checkInWindow,
        viajeros: compra.viajeros || [],
        aerolinea: 'VuelaVuela' // Valor por defecto
      };
    });

    res.json({
      success: true,
      data: comprasConEstado
    });
  } catch (error) {
    console.error('❌ Error buscando compras por documento:', error);
    res.status(500).json({
      success: false,
      error: 'Error al buscar compras',
      details: error.message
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

    // Verificar que la compra esté completada
    if (compra.estado !== 'completada') {
      throw new Error('Solo se pueden cancelar compras completadas');
    }

    // Verificar que no se haya realizado check-in
    const checkinResult = await client.query(`
      SELECT t.idtiquete
      FROM tiquete t
      INNER JOIN viajeros_compra vc ON vc.idviajero = t.idcliente
      WHERE vc.idcompra = $1
      LIMIT 1
    `, [idcompra]);

    if (checkinResult.rows.length > 0) {
      throw new Error('No se puede cancelar. Ya se ha realizado el check-in para este vuelo');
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

    // Obtener asientos a liberar
    const asientosALiberar = viajeros.map(v => v.numerosilla);
    
    // Obtener JSON actual de asientos
    const vueloAsientosResult = await client.query(
      'SELECT asientos FROM Vuelo WHERE idVuelo = $1',
      [compra.idvuelo]
    );
    
    let asientosJson = vueloAsientosResult.rows[0].asientos;
    
    // Marcar asientos como disponibles en el JSON
    for (const asientoALiberar of asientosALiberar) {
      const asientoIndex = asientosJson.findIndex(a => a.nombre === asientoALiberar);
      if (asientoIndex !== -1) {
        asientosJson[asientoIndex].estado = 'disponible';
      }
    }

    // Actualizar JSON de asientos (sin columna asientosdisponibles)
    await client.query(
      'UPDATE vuelo SET asientos = $1 WHERE idvuelo = $2',
      [JSON.stringify(asientosJson), compra.idvuelo]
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
