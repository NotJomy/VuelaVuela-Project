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

    // 2. Generar noticias para cada compra
    for (const compra of comprasResult.rows) {
      const horasHastaVuelo = calcularHorasHastaVuelo(compra.fechasalida, compra.horasalida);
      
      // Check-in disponible (entre 24 horas y 1 hora antes del vuelo)
      if (horasHastaVuelo <= 24 && horasHastaVuelo > 1) {
        noticias.push({
          tipo: "Check-in",
          titulo: "Check-in Disponible",
          descripcion: `Ya puedes hacer check-in para tu vuelo a ${compra.destino}`,
          ubicacion: `${compra.origen} → ${compra.destino}`,
          codigoVuelo: compra.codigovuelo || `VV-${compra.idvuelo}`,
          fecha: formatearFecha(new Date()),
          color: "#f59e0b",
          bgColor: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
          imageStyle: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
          icon: "🎫",
          fechaSalida: compra.fechasalida,
          horaSalida: compra.horasalida,
          prioridad: 1
        });
      }
      
      // Recordatorio de vuelo próximo (menos de 6 horas)
      if (horasHastaVuelo <= 6 && horasHastaVuelo > 0) {
        noticias.push({
          tipo: "Recordatorio",
          titulo: "Vuelo Próximo",
          descripcion: `Tu vuelo sale en aproximadamente ${Math.ceil(horasHastaVuelo)} horas`,
          ubicacion: `${compra.origen} → ${compra.destino}`,
          codigoVuelo: compra.codigovuelo || `VV-${compra.idvuelo}`,
          fecha: formatearFecha(new Date()),
          color: "#dc2626",
          bgColor: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
          imageStyle: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
          icon: "⚠️",
          fechaSalida: compra.fechasalida,
          horaSalida: compra.horasalida,
          prioridad: 0
        });
      }
      
      // Confirmación de vuelo
      if (horasHastaVuelo > 24 && horasHastaVuelo <= 168) { // Entre 1 día y 1 semana
        noticias.push({
          tipo: "Confirmación",
          titulo: "Vuelo Confirmado",
          descripcion: `Tu vuelo a ${compra.destino} está confirmado para el ${formatearFecha(compra.fechasalida)}`,
          ubicacion: `${compra.origen} → ${compra.destino}`,
          codigoVuelo: compra.codigovuelo || `VV-${compra.idvuelo}`,
          fecha: formatearFecha(compra.fechacompra),
          color: "#16a34a",
          bgColor: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
          imageStyle: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
          icon: "✅",
          fechaSalida: compra.fechasalida,
          horaSalida: compra.horasalida,
          prioridad: 3
        });
      }
    }

    // 3. Obtener ofertas generales (vuelos con descuento)
    const ofertasResult = await pool.query(`
      SELECT *
      FROM vuelo 
      WHERE fechasalida >= CURRENT_DATE 
      AND precio_original > 0 
      AND costo < precio_original * 0.8
      ORDER BY fechasalida ASC
      LIMIT 3
    `);

    // 4. Generar noticias de ofertas
    for (const oferta of ofertasResult.rows) {
      const descuento = Math.round(((oferta.precio_original - oferta.costo) / oferta.precio_original) * 100);
      
      noticias.push({
        tipo: "Oferta",
        titulo: `${oferta.destino} en Oferta`,
        descripcion: `Vuela a ${oferta.destino} con ${descuento}% de descuento`,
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

    // 5. Ordenar por prioridad y fecha
    return noticias.sort((a, b) => {
      if (a.prioridad !== b.prioridad) {
        return a.prioridad - b.prioridad;
      }
      return new Date(b.fechaSalida) - new Date(a.fechaSalida);
    });

  } catch (error) {
    console.error('Error generando noticias automáticas:', error);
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