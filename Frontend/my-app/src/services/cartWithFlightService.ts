// Service to combine cart items with full flight information

import { cartService, CartItem } from './cartService';
import { Flight } from './flightService';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
    ? 'https://vuelavuela-project.onrender.com/api' 
    : 'http://localhost:4000/api');

export interface EnrichedCartItem extends CartItem {
  // Información completa del vuelo desde la base de datos
  codigoVuelo: string;
  origen: string;
  destino: string;
  fechaSalida: string;
  horaSalida: string;
  fechaLlegada: string;
  horaLlegada: string;
  duracion: string;
  costo: number;
  tipo: string;
  aerolinea: string;
  image: string;
  // Información adicional calculada
  date: string; // Fecha formateada para mostrar
  time: string; // Hora formateada para mostrar
  price: number; // Precio por pasajero
  class: string; // Clase del vuelo formateada
  // Información de expiración
  isExpired: boolean; // Si el vuelo ya expiró
  timeToExpire?: string; // Tiempo restante hasta expirar (formato legible)
  minutesToExpire?: number; // Minutos restantes hasta expirar
}

class CartWithFlightService {
  // Obtener información completa de un vuelo por ID
  private async getFlightById(vueloId: number): Promise<Flight | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/vuelos/${vueloId}`);
      
      if (!response.ok) {
        console.warn(`⚠️ Vuelo ${vueloId} no encontrado en la base de datos`);
        return null;
      }
      
      const rawFlight = await response.json();
      
      // Mapear los campos de la API
      return {
        idVuelo: rawFlight.idvuelo,
        codigoVuelo: rawFlight.codigovuelo,
        origen: rawFlight.origen,
        destino: rawFlight.destino,
        fechaSalida: rawFlight.fechasalida,
        horaSalida: rawFlight.horasalida,
        fechaLlegada: rawFlight.fechallegada,
        horaLlegada: rawFlight.horallegada,
        duracion: rawFlight.duracion,
        costo: parseFloat(rawFlight.costo),
        tipo: rawFlight.tipo,
        estado: rawFlight.estado,
        asientosTotales: rawFlight.asientostotales || 0,
        asientosDisponibles: rawFlight.availableSeats || 0
      };
    } catch (error) {
      console.error(`❌ Error obteniendo vuelo ${vueloId}:`, error);
      return null;
    }
  }

  // Formatear fecha para mostrar
  private formatDate(fechaISO: string): string {
    try {
      const fecha = new Date(fechaISO);
      return fecha.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Error formateando fecha:', error);
      return fechaISO;
    }
  }

  // Formatear hora para mostrar
  private formatTime(horaString: string): string {
    try {
      // Si es formato HH:MM:SS, convertir a HH:MM AM/PM
      const [hour, minute] = horaString.split(':').map(Number);
      const date = new Date();
      date.setHours(hour, minute);
      
      return date.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      console.error('Error formateando hora:', error);
      return horaString;
    }
  }

  // Formatear tipo de vuelo para mostrar como clase
  private formatFlightClass(tipo: string): string {
    const classMap: Record<string, string> = {
      'nacional': 'Clase Estándar',
      'internacional': 'Clase Internacional',
      'business': 'Clase Business',
      'primera': 'Primera Clase'
    };
    
    return classMap[tipo.toLowerCase()] || 'Clase Estándar';
  }

  // Calcular información de expiración del vuelo
  private calculateExpirationInfo(fechaSalida: string, horaSalida: string) {
    try {
      // Crear fecha de salida del vuelo
      const flightDateTime = new Date(`${fechaSalida}T${horaSalida}`);
      const now = new Date();
      
      // Calcular tiempo límite para compra (1 hora antes del vuelo)
      const purchaseDeadline = new Date(flightDateTime);
      purchaseDeadline.setHours(purchaseDeadline.getHours() - 1);
      
      // Calcular diferencia en minutos
      const diffMs = purchaseDeadline.getTime() - now.getTime();
      const minutesToExpire = Math.floor(diffMs / (1000 * 60));
      
      // Verificar si ya expiró (menos de 1 hora para el despegue o ya despegó)
      const isExpired = minutesToExpire <= 0;
      
      return {
        isExpired,
        minutesToExpire: null, // No mostrar tiempo restante
        timeToExpire: null     // No mostrar tiempo restante
      };
    } catch (error) {
      console.error('Error calculando información de expiración:', error);
      return {
        isExpired: true, // Por seguridad, marcar como expirado si hay error
        minutesToExpire: null,
        timeToExpire: null
      };
    }
  }

  // Enriquecer item del carrito con información completa del vuelo
  private async enrichCartItem(cartItem: CartItem): Promise<EnrichedCartItem | null> {
    const flight = await this.getFlightById(cartItem.idVuelo);
    
    if (!flight) {
      console.warn(`⚠️ No se pudo cargar información del vuelo ${cartItem.idVuelo}`);
      // Retornar un item básico en lugar de null para evitar que se pierda del carrito
      return {
        ...cartItem,
        codigoVuelo: `VUELO-${cartItem.idVuelo}`,
        origen: 'Origen no disponible',
        destino: 'Destino no disponible',
        fechaSalida: new Date().toISOString().split('T')[0],
        horaSalida: '00:00:00',
        fechaLlegada: new Date().toISOString().split('T')[0],
        horaLlegada: '00:00:00',
        duracion: 'No disponible',
        costo: 0,
        tipo: 'nacional',
        aerolinea: 'VuelaVuela',
        image: cartService.getDestinationImage('default'),
        date: 'Fecha no disponible',
        time: 'Hora no disponible',
        price: 0,
        class: 'Información no disponible',
        isExpired: true, // Marcar como expirado para que no se pueda procesar
        timeToExpire: undefined,
        minutesToExpire: undefined
      };
    }

    // Calcular información de expiración
    const expirationInfo = this.calculateExpirationInfo(flight.fechaSalida, flight.horaSalida);

    return {
      ...cartItem,
      codigoVuelo: flight.codigoVuelo,
      origen: flight.origen,
      destino: flight.destino,
      fechaSalida: flight.fechaSalida,
      horaSalida: flight.horaSalida,
      fechaLlegada: flight.fechaLlegada,
      horaLlegada: flight.horaLlegada,
      duracion: typeof flight.duracion === 'string' ? flight.duracion : cartService.formatDuration(flight.duracion || 0),
      costo: flight.costo,
      tipo: flight.tipo,
      aerolinea: 'VuelaVuela', // Valor fijo ya que eliminamos la columna aerolinea
      image: cartService.getDestinationImage(flight.destino),
      // Campos formateados para el frontend
      date: this.formatDate(flight.fechaSalida),
      time: this.formatTime(flight.horaSalida),
      price: flight.costo,
      class: this.formatFlightClass(flight.tipo),
      // Información de expiración
      isExpired: expirationInfo.isExpired,
      timeToExpire: undefined,
      minutesToExpire: undefined
    };
  }

  // Obtener carrito enriquecido con información completa de vuelos
  async getEnrichedCart(clienteId: number): Promise<EnrichedCartItem[]> {
    try {
      console.log('🛒 Obteniendo carrito enriquecido para cliente:', clienteId);
      
      // Obtener items del carrito
      const cartItems = await cartService.getCart(clienteId);
      
      if (cartItems.length === 0) {
        console.log('🛒 Carrito vacío');
        return [];
      }

      // Enriquecer cada item con información del vuelo
      const enrichedItems = await Promise.all(
        cartItems.map(item => this.enrichCartItem(item))
      );

      // Filtrar solo items que no pudieron ser enriquecidos (nunca null ahora, pero mantenemos la lógica)
      const validItems = enrichedItems.filter((item): item is EnrichedCartItem => item !== null);
      
      // Separar vuelos con información válida de los que tienen datos faltantes
      const fullyValidItems = validItems.filter(item => 
        item.origen !== 'Origen no disponible' && item.price > 0
      );
      const invalidFlightItems = validItems.filter(item => 
        item.origen === 'Origen no disponible' || item.price === 0
      );

      // Si hay vuelos con información inválida, intentar limpiarlos del carrito
      if (invalidFlightItems.length > 0) {
        console.log(`🔄 Encontrados ${invalidFlightItems.length} vuelos con información inválida, limpiando carrito...`);
        try {
          // Solo mantener vuelos válidos en el carrito
          const cleanCartItems = fullyValidItems.map(item => ({
            idVuelo: item.idVuelo,
            passengers: item.passengers
          }));
          await cartService.updateCart(clienteId, cleanCartItems);
          console.log('✅ Carrito limpiado de vuelos inválidos');
          
          // Retornar solo los vuelos válidos
          console.log('✅ Carrito enriquecido obtenido:', fullyValidItems.length, 'items válidos');
          return fullyValidItems;
        } catch (updateError) {
          console.error('⚠️ Error limpiando vuelos inválidos del carrito:', updateError);
          // Si no se puede limpiar el carrito, al menos retornar todos los items para que el usuario pueda verlos
        }
      }

      console.log('✅ Carrito enriquecido obtenido:', validItems.length, 'items');
      return validItems;
    } catch (error) {
      console.error('❌ Error obteniendo carrito enriquecido:', error);
      throw error;
    }
  }

  // Agregar vuelo al carrito (solo necesita ID y passengers)
  async addFlightToCart(clienteId: number, vueloId: number, passengers: number = 1): Promise<EnrichedCartItem[]> {
    try {
      console.log('🛒 Agregando vuelo al carrito:', { clienteId, vueloId, passengers });
      
      // Verificar que el vuelo existe
      const flight = await this.getFlightById(vueloId);
      if (!flight) {
        throw new Error('El vuelo no existe o no está disponible');
      }

      // Agregar al carrito en la base de datos
      await cartService.addToCart(clienteId, {
        idVuelo: vueloId,
        passengers
      });

      // Retornar carrito enriquecido actualizado
      return await this.getEnrichedCart(clienteId);
    } catch (error) {
      console.error('❌ Error agregando vuelo al carrito:', error);
      throw error;
    }
  }

  // Actualizar cantidad de pasajeros
  async updatePassengers(clienteId: number, vueloId: number, passengers: number): Promise<EnrichedCartItem[]> {
    try {
      console.log('🛒 Actualizando pasajeros:', { clienteId, vueloId, passengers });
      
      // Obtener carrito actual
      const cartItems = await cartService.getCart(clienteId);
      
      // Actualizar el item específico
      const updatedItems = cartItems.map(item => 
        item.idVuelo === vueloId 
          ? { ...item, passengers }
          : item
      );

      // Guardar carrito actualizado
      await cartService.updateCart(clienteId, updatedItems);

      // Retornar carrito enriquecido actualizado
      return await this.getEnrichedCart(clienteId);
    } catch (error) {
      console.error('❌ Error actualizando pasajeros:', error);
      throw error;
    }
  }

  // Remover vuelo del carrito
  async removeFlightFromCart(clienteId: number, vueloId: number): Promise<EnrichedCartItem[]> {
    try {
      console.log('🛒 Removiendo vuelo del carrito:', { clienteId, vueloId });
      
      await cartService.removeFromCart(clienteId, vueloId);
      
      // Retornar carrito enriquecido actualizado
      return await this.getEnrichedCart(clienteId);
    } catch (error) {
      console.error('❌ Error removiendo vuelo del carrito:', error);
      throw error;
    }
  }

  // Limpiar carrito completo
  async clearCart(clienteId: number): Promise<void> {
    try {
      console.log('🛒 Limpiando carrito completo para cliente:', clienteId);
      await cartService.clearCart(clienteId);
    } catch (error) {
      console.error('❌ Error limpiando carrito:', error);
      throw error;
    }
  }

  // Remover automáticamente vuelos expirados del carrito
  async removeExpiredFlights(clienteId: number): Promise<number> {
    try {
      console.log('🛒 Verificando vuelos expirados para cliente:', clienteId);
      
      // Obtener carrito enriquecido
      const enrichedCart = await this.getEnrichedCart(clienteId);
      
      // Encontrar vuelos expirados
      const expiredFlights = enrichedCart.filter(flight => flight.isExpired);
      
      if (expiredFlights.length > 0) {
        console.log('🛒 Removiendo', expiredFlights.length, 'vuelos expirados');
        
        // Remover cada vuelo expirado
        for (const flight of expiredFlights) {
          await cartService.removeFromCart(clienteId, flight.idVuelo);
        }
      }
      
      return expiredFlights.length;
    } catch (error) {
      console.error('❌ Error removiendo vuelos expirados:', error);
      throw error;
    }
  }
}

// Exportar instancia única del servicio
export const cartWithFlightService = new CartWithFlightService();