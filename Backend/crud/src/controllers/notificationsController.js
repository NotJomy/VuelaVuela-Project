import pool from '../database.js';

// Función para calcular horas entre fechas
const calcularHorasHastaVuelo = (fechaSalida, horaSalida) => {
  const fechaHoraVuelo = new Date(`${fechaSalida}T${horaSalida}`);
  const fechaActual = new Date();
  return (fechaHoraVuelo.getTime() - fechaActual.getTime()) / (1000 * 60 * 60);
};

// Función para formatear fecha
const formatearFecha = (fecha) => {
  return new Date(fecha).toLocaleDateString('es-CO', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

// Función para generar noticias automáticas basadas en compras del cliente
const generarNoticiasAutomaticas = async (idcliente) => {
  const noticias = [];
  console.log(`🔔 Generando noticias automáticas para cliente: ${idcliente}`);

  try {
    // 1. Obtener compras activas del cliente (próximos vuelos)
    const comprasResult = await pool.query(`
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
        v.clase
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      WHERE c.idcliente = $1 AND c.estado = 'completada' AND v.fechasalida >= CURRENT_DATE
      ORDER BY v.fechasalida ASC
    `, [idcliente]);

    console.log(`✈️ Encontradas ${comprasResult.rows.length} compras activas para cliente ${idcliente}`);

    // 2. Generar noticias para cada compra según los requerimientos específicos
    for (const compra of comprasResult.rows) {
      const ahora = new Date();
      const fechaHoraVuelo = new Date(`${compra.fechasalida}T${compra.horasalida}`);
      const horasHastaVuelo = (fechaHoraVuelo.getTime() - ahora.getTime()) / (1000 * 60 * 60);
      const diasDesdeCompra = (ahora.getTime() - new Date(compra.fechacompra).getTime()) / (1000 * 60 * 60 * 24);
      
      console.log(`📊 Vuelo ${compra.codigovuelo}: ${horasHastaVuelo.toFixed(1)} horas hasta salida, ${diasDesdeCompra.toFixed(1)} días desde compra`);

      // REQUERIMIENTO 1: Check-in disponible (vuelos que ya están listos para check-in - 24 horas antes)
      if (horasHastaVuelo <= 24 && horasHastaVuelo > 1) {
        console.log(`✅ Generando notificación de check-in para vuelo ${compra.codigovuelo}`);
        noticias.push({
          tipo: "Check-in",
          titulo: "Check-in Disponible",
          descripcion: `Ya puedes hacer check-in para tu vuelo a ${compra.destino}. Hazlo ahora y evita las colas en el aeropuerto.`,
          ubicacion: `${compra.origen} → ${compra.destino}`,
          codigoVuelo: compra.codigovuelo || `VV-${compra.idvuelo}`,
          fecha: formatearFecha(new Date()),
          color: "#f59e0b",
          bgColor: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
          imageStyle: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
          icon: "🎫",
          fechaSalida: compra.fechasalida,
          horaSalida: compra.horasalida,
          prioridad: 1,
          horasRestantes: Math.ceil(horasHastaVuelo)
        });
      }

      // REQUERIMIENTO 2: Vuelos confirmados recientemente (comprados en los últimos 3 días)
      if (diasDesdeCompra <= 3) {
        console.log(`✅ Generando notificación de confirmación reciente para vuelo ${compra.codigovuelo}`);
        noticias.push({
          tipo: "Confirmación",
          titulo: "Vuelo Confirmado Recientemente",
          descripcion: `Tu vuelo a ${compra.destino} fue confirmado exitosamente. Todos los detalles han sido enviados a tu correo electrónico.`,
          ubicacion: `${compra.origen} → ${compra.destino}`,
          codigoVuelo: compra.codigovuelo || `VV-${compra.idvuelo}`,
          fecha: formatearFecha(compra.fechacompra),
          color: "#16a34a",
          bgColor: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
          imageStyle: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
          icon: "✅",
          fechaSalida: compra.fechasalida,
          horaSalida: compra.horasalida,
          prioridad: 2,
          diasDesdeCompra: Math.floor(diasDesdeCompra)
        });
      }

      // REQUERIMIENTO 3: Recordatorios de vuelos que salen en 1 día (mañana)
      if (horasHastaVuelo <= 24 && horasHastaVuelo > 12) {
        console.log(`✅ Generando recordatorio de vuelo para mañana ${compra.codigovuelo}`);
        noticias.push({
          tipo: "Recordatorio",
          titulo: "Vuelo Mañana",
          descripcion: `No olvides tu vuelo mañana a las ${compra.horasalida}. Te recomendamos llegar al aeropuerto 2 horas antes del vuelo.`,
          ubicacion: `${compra.origen} → ${compra.destino}`,
          codigoVuelo: compra.codigovuelo || `VV-${compra.idvuelo}`,
          fecha: formatearFecha(new Date()),
          color: "#dc2626",
          bgColor: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
          imageStyle: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
          icon: "⚠️",
          fechaSalida: compra.fechasalida,
          horaSalida: compra.horasalida,
          prioridad: 0,
          horasRestantes: Math.ceil(horasHastaVuelo)
        });
      }

      // Recordatorio urgente (vuelo sale en menos de 6 horas)
      if (horasHastaVuelo <= 6 && horasHastaVuelo > 0) {
        console.log(`🚨 Generando recordatorio urgente para vuelo ${compra.codigovuelo}`);
        noticias.push({
          tipo: "Urgente",
          titulo: "¡Vuelo Muy Próximo!",
          descripcion: `Tu vuelo sale en ${Math.ceil(horasHastaVuelo)} horas. Dirígete al aeropuerto ahora para evitar retrasos.`,
          ubicacion: `${compra.origen} → ${compra.destino}`,
          codigoVuelo: compra.codigovuelo || `VV-${compra.idvuelo}`,
          fecha: formatearFecha(new Date()),
          color: "#dc2626",
          bgColor: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
          imageStyle: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
          icon: "🚨",
          fechaSalida: compra.fechasalida,
          horaSalida: compra.horasalida,
          prioridad: 0,
          horasRestantes: Math.ceil(horasHastaVuelo)
        });
      }
    }

    // 3. Obtener reservas pendientes próximas a vencer (24 horas)
    const reservasResult = await pool.query(`
      SELECT 
        r.*,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        v.codigovuelo
      FROM reserva r
      INNER JOIN vuelo v ON r.idvuelo = v.idvuelo
      WHERE r.idcliente = $1 
      AND r.estado = 'activa'
      AND r.fecha_vencimiento >= CURRENT_TIMESTAMP
      AND r.fecha_vencimiento <= CURRENT_TIMESTAMP + INTERVAL '24 hours'
      ORDER BY r.fecha_vencimiento ASC
    `, [idcliente]);

    console.log(`📋 Encontradas ${reservasResult.rows.length} reservas próximas a vencer para cliente ${idcliente}`);

    // 4. Generar noticias para reservas próximas a vencer
    for (const reserva of reservasResult.rows) {
      const horasHastaVencimiento = (new Date(reserva.fecha_vencimiento).getTime() - new Date().getTime()) / (1000 * 60 * 60);
      
      noticias.push({
        tipo: "Reserva",
        titulo: "Reserva Próxima a Vencer",
        descripcion: `Tu reserva vence en ${Math.ceil(horasHastaVencimiento)} horas. Completa el pago para confirmar tu vuelo.`,
        ubicacion: `${reserva.origen} → ${reserva.destino}`,
        codigoVuelo: reserva.codigovuelo || `VV-${reserva.idvuelo}`,
        fecha: formatearFecha(new Date()),
        color: "#f97316",
        bgColor: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
        imageStyle: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
        icon: "⏰",
        fechaSalida: reserva.fechasalida,
        horaSalida: reserva.horasalida,
        prioridad: 0.5,
        horasHastaVencimiento: Math.ceil(horasHastaVencimiento)
      });
    }

    // 5. Obtener ofertas generales (vuelos con descuento) - solo si no hay muchas noticias personales
    if (noticias.length < 3) {
      console.log(`💰 Buscando ofertas generales para completar noticias`);
      const ofertasResult = await pool.query(`
        SELECT *
        FROM vuelo 
        WHERE fechasalida >= CURRENT_DATE 
        AND precio_original > 0 
        AND costo < precio_original * 0.8
        ORDER BY fechasalida ASC
        LIMIT 3
      `);

      console.log(`💰 Encontradas ${ofertasResult.rows.length} ofertas disponibles`);

      // 6. Generar noticias de ofertas
      for (const oferta of ofertasResult.rows) {
        const descuento = Math.round(((oferta.precio_original - oferta.costo) / oferta.precio_original) * 100);
        
        noticias.push({
          tipo: "Oferta",
          titulo: `${oferta.destino} en Oferta`,
          descripcion: `Vuela a ${oferta.destino} con ${descuento}% de descuento. Oferta válida por tiempo limitado.`,
          ubicacion: `${oferta.origen} → ${oferta.destino}`,
          codigoVuelo: `$${oferta.costo.toLocaleString('es-CO')}`,
          fecha: formatearFecha(new Date()),
          color: "#7c3aed",
          bgColor: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
          imageStyle: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
          icon: "💰",
          discount: `${descuento}% OFF`,
          priceButton: "Ver Oferta",
          fechaSalida: oferta.fechasalida,
          horaSalida: oferta.horasalida,
          prioridad: 4
        });
      }
    }

    // 7. Ordenar por prioridad (menor número = mayor prioridad) y fecha
    const noticiasOrdenadas = noticias.sort((a, b) => {
      if (a.prioridad !== b.prioridad) {
        return a.prioridad - b.prioridad;
      }
      return new Date(b.fechaSalida) - new Date(a.fechaSalida);
    });

    console.log(`📰 Generadas ${noticiasOrdenadas.length} noticias totales para cliente ${idcliente}`);
    return noticiasOrdenadas;

  } catch (error) {
    console.error('❌ Error generando noticias automáticas:', error);
    return [];
  }
};

// Obtener noticias para la página principal (últimas 4)
export const getMainPageNews = async (req, res) => {
  try {
    const { idcliente } = req.params;
    
    console.log(`🔔 Obteniendo noticias para cliente: ${idcliente}`);

    // Verificar si el cliente está suscrito
    const clienteResult = await pool.query(
      'SELECT notifications_subscribed FROM cliente WHERE idcliente = $1',
      [idcliente]
    );

    if (clienteResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    const cliente = clienteResult.rows[0];
    const isSubscribed = cliente.notifications_subscribed || false;

    if (!isSubscribed) {
      return res.json({
        success: true,
        subscribed: false,
        message: 'Cliente no suscrito a notificaciones'
      });
    }

    // Generar noticias automáticas
    const noticiasAutomaticas = await generarNoticiasAutomaticas(idcliente);

    // Tomar solo las primeras 4
    const noticiasParaMainPage = noticiasAutomaticas.slice(0, 4);

    res.json({
      success: true,
      subscribed: true,
      data: noticiasParaMainPage.map((noticia, index) => ({
        id: index + 1,
        type: noticia.tipo,
        date: noticia.fecha,
        title: noticia.titulo,
        description: noticia.descripcion,
        location: noticia.ubicacion,
        flightCode: noticia.codigoVuelo,
        color: noticia.color,
        bgColor: noticia.bgColor,
        imageStyle: noticia.imageStyle,
        icon: noticia.icon,
        discount: noticia.discount,
        priceButton: noticia.priceButton
      }))
    });

  } catch (error) {
    console.error('❌ Error obteniendo noticias para main page:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener noticias'
    });
  }
};

// Obtener todas las noticias del cliente (paginadas)
export const getAllClientNews = async (req, res) => {
  try {
    const { idcliente } = req.params;
    const { page = 1, limit = 10, sortBy = 'date', sortOrder = 'desc' } = req.query;
    
    console.log(`🔔 Obteniendo todas las noticias para cliente: ${idcliente}`);

    // Verificar suscripción
    const clienteResult = await pool.query(
      'SELECT notifications_subscribed, nombre, apellido FROM cliente WHERE idcliente = $1',
      [idcliente]
    );

    if (clienteResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    const cliente = clienteResult.rows[0];
    const isSubscribed = cliente.notifications_subscribed || false;

    if (!isSubscribed) {
      return res.json({
        success: true,
        subscribed: false,
        message: 'Cliente no suscrito a notificaciones'
      });
    }

    // Generar todas las noticias automáticas
    const todasLasNoticias = await generarNoticiasAutomaticas(idcliente);

    // Aplicar ordenamiento
    let noticiasOrdenadas = [...todasLasNoticias];
    if (sortBy === 'date') {
      noticiasOrdenadas.sort((a, b) => {
        const fechaA = new Date(a.fechaSalida);
        const fechaB = new Date(b.fechaSalida);
        return sortOrder === 'desc' ? fechaB - fechaA : fechaA - fechaB;
      });
    } else if (sortBy === 'type') {
      noticiasOrdenadas.sort((a, b) => {
        const comparison = a.tipo.localeCompare(b.tipo);
        return sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    // Aplicar paginación
    const offset = (page - 1) * limit;
    const noticiasPaginadas = noticiasOrdenadas.slice(offset, offset + parseInt(limit));

    res.json({
      success: true,
      subscribed: true,
      data: noticiasPaginadas.map((noticia, index) => ({
        id: offset + index + 1,
        type: noticia.tipo,
        date: noticia.fecha,
        title: noticia.titulo,
        description: noticia.descripcion,
        location: noticia.ubicacion,
        flightCode: noticia.codigoVuelo,
        color: noticia.color,
        bgColor: noticia.bgColor,
        imageStyle: noticia.imageStyle,
        icon: noticia.icon,
        discount: noticia.discount,
        priceButton: noticia.priceButton,
        priority: noticia.prioridad,
        flightDate: noticia.fechaSalida,
        flightTime: noticia.horaSalida
      })),
      pagination: {
        currentPage: parseInt(page),
        totalItems: todasLasNoticias.length,
        totalPages: Math.ceil(todasLasNoticias.length / limit),
        itemsPerPage: parseInt(limit)
      },
      sorting: {
        sortBy,
        sortOrder
      }
    });

  } catch (error) {
    console.error('❌ Error obteniendo todas las noticias:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener noticias'
    });
  }
};

// Marcar notificación como leída (placeholder para futuras funcionalidades)
export const markAsRead = async (req, res) => {
  try {
    const { idnotificacion } = req.params;
    
    // Por ahora, solo devolver éxito ya que las noticias son generadas dinámicamente
    res.json({
      success: true,
      message: 'Notificación marcada como leída'
    });

  } catch (error) {
    console.error('❌ Error marcando notificación como leída:', error);
    res.status(500).json({
      success: false,
      error: 'Error al marcar notificación'
    });
  }
};

// Verificar estado de suscripción (endpoint público)
export const getSubscriptionStatus = async (req, res) => {
  try {
    const { idcliente } = req.params;
    
    console.log(`🔔 Verificando suscripción para cliente: ${idcliente} (público)`);

    // Verificar si el cliente existe y su estado de suscripción
    const clienteResult = await pool.query(
      'SELECT notifications_subscribed FROM cliente WHERE idcliente = $1',
      [idcliente]
    );

    if (clienteResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    const isSubscribed = clienteResult.rows[0].notifications_subscribed || false;

    if (isSubscribed) {
      // Si está suscrito, generar noticias de muestra
      const noticiasAutomaticas = await generarNoticiasAutomaticas(idcliente);
      const noticiasParaMainPage = noticiasAutomaticas.slice(0, 4);

      res.json({
        success: true,
        subscribed: true,
        data: noticiasParaMainPage.map((noticia, index) => ({
          id: index + 1,
          type: noticia.tipo,
          date: noticia.fecha,
          title: noticia.titulo,
          description: noticia.descripcion,
          location: noticia.ubicacion,
          flightCode: noticia.codigoVuelo,
          color: noticia.color,
          bgColor: noticia.bgColor,
          imageStyle: noticia.imageStyle,
          icon: noticia.icon,
          discount: noticia.discount,
          priceButton: noticia.priceButton
        }))
      });
    } else {
      res.json({
        success: true,
        subscribed: false,
        message: 'Cliente no suscrito a notificaciones'
      });
    }

  } catch (error) {
    console.error('❌ Error verificando suscripción:', error);
    res.status(500).json({
      success: false,
      error: 'Error al verificar suscripción'
    });
  }
};

// Suscribirse a notificaciones (endpoint público)
export const subscribePublic = async (req, res) => {
  try {
    const { idcliente } = req.params;
    
    console.log(`🔔 Suscripción pública para cliente ${idcliente}`);

    // Verificar que el campo existe en la tabla cliente
    const checkColumnResult = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'cliente' AND column_name = 'notifications_subscribed'
    `);

    // Si no existe la columna, crearla
    if (checkColumnResult.rows.length === 0) {
      console.log('📝 Creando columna notifications_subscribed...');
      await pool.query(`
        ALTER TABLE cliente 
        ADD COLUMN notifications_subscribed BOOLEAN DEFAULT false
      `);
    }

    // Actualizar suscripción del cliente
    const result = await pool.query(
      'UPDATE cliente SET notifications_subscribed = $1 WHERE idcliente = $2 RETURNING *',
      [true, idcliente]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Cliente suscrito a notificaciones exitosamente',
      subscribed: true
    });

  } catch (error) {
    console.error('❌ Error en suscripción pública:', error);
    res.status(500).json({
      success: false,
      error: 'Error al suscribirse'
    });
  }
};

// Suscribir/desuscribir cliente a las notificaciones (con autenticación)
export const toggleSubscription = async (req, res) => {
  try {
    const { idcliente } = req.params;
    const { subscribed } = req.body;
    
    console.log(`🔔 Actualizando suscripción para cliente ${idcliente}: ${subscribed}`);

    // Verificar que el campo existe en la tabla cliente
    const checkColumnResult = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'cliente' AND column_name = 'notifications_subscribed'
    `);

    // Si no existe la columna, crearla
    if (checkColumnResult.rows.length === 0) {
      console.log('📝 Creando columna notifications_subscribed...');
      await pool.query(`
        ALTER TABLE cliente 
        ADD COLUMN notifications_subscribed BOOLEAN DEFAULT false
      `);
    }

    // Actualizar suscripción del cliente
    const result = await pool.query(
      'UPDATE cliente SET notifications_subscribed = $1 WHERE idcliente = $2 RETURNING *',
      [subscribed, idcliente]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    res.json({
      success: true,
      message: subscribed ? 'Cliente suscrito a notificaciones' : 'Cliente desuscrito de notificaciones',
      subscribed: result.rows[0].notifications_subscribed
    });

  } catch (error) {
    console.error('❌ Error actualizando suscripción:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar suscripción'
    });
  }
};