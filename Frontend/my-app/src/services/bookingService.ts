// Servicio para manejar compras y reservas de vuelos
import {
  CreateCompraData,
  CreateReservaData,
  CompraResponse,
  ReservaResponse,
  AvailabilityCheck,
  AvailabilityResponse,
  TravelerInfo,
  FlightClass,
  TransactionType,
} from '../types/booking';

class BookingService {
  private static baseURL = process.env.NEXT_PUBLIC_API_URL || 
    (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
      ? 'https://vuelavuela-project.onrender.com/api' 
      : 'http://localhost:4000/api');

  // Obtener headers con autorización
  private static getAuthHeaders(): HeadersInit {
    const token = typeof window !== 'undefined' ? localStorage.getItem('vuelavuela_token') : null;
    
    if (!token) {
      throw new Error('Token de acceso requerido');
    }
    
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }

  // Generar código único para compra o reserva
  private static generateCode(type: 'compra' | 'reserva'): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    const prefix = type === 'compra' ? 'CMP' : 'RSV';
    return `${prefix}-${timestamp}-${random}`;
  }

  // Verificar disponibilidad de asientos
  static async checkAvailability(data: AvailabilityCheck): Promise<AvailabilityResponse> {
    try {
      console.log('🔍 Verificando disponibilidad:', data);
      
      const response = await fetch(`${this.baseURL}/vuelos/${data.idvuelo}/disponibilidad`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          cantidad: data.cantidad,
          clase: data.clase,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al verificar disponibilidad');
      }

      console.log('✅ Disponibilidad verificada:', result);
      return result;
    } catch (error) {
      console.error('❌ Error verificando disponibilidad:', error);
      throw error;
    }
  }

  // Crear una compra
  static async createCompra(
    idcliente: number,
    idvuelo: number,
    viajeros: TravelerInfo[],
    clase: FlightClass,
    total: number,
    idmetodopago: number
  ): Promise<CompraResponse> {
    try {
      console.log('💳 Creando compra:', { idcliente, idvuelo, viajeros: viajeros.length, clase, total });

      // Generar código de compra
      const codigocompra = this.generateCode('compra');

      const compraData = {
        idcliente,
        idvuelo,
        fechacompra: new Date().toISOString(),
        totalpagado: total,
        estado: 'confirmada',
        metodopago: idmetodopago.toString(),
        referenciapago: `REF-${Date.now()}`,
        codigocompra,
        viajeros,
        clase,
      };

      const response = await fetch(`${this.baseURL}/compras`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(compraData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al crear la compra');
      }

      console.log('✅ Compra creada exitosamente:', result);
      return result;
    } catch (error) {
      console.error('❌ Error creando compra:', error);
      throw error;
    }
  }

  // Crear una reserva
  static async createReserva(
    idcliente: number,
    idvuelo: number,
    viajeros: TravelerInfo[],
    clase: FlightClass,
    total: number
  ): Promise<ReservaResponse> {
    try {
      console.log('📝 Creando reserva:', { idcliente, idvuelo, viajeros: viajeros.length, clase, total });

      // Generar código de reserva
      const codigoreserva = this.generateCode('reserva');

      const reservaData = {
        idcliente,
        idvuelo,
        vigencia: 24, // 24 horas
        totalreserva: total,
        estado: 'activa', // Estado activa
        codigoreserva,
        viajeros,
        clase,
      };

      const response = await fetch(`${this.baseURL}/reservas`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(reservaData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al crear la reserva');
      }

      console.log('✅ Reserva creada exitosamente:', result);
      return result;
    } catch (error) {
      console.error('❌ Error creando reserva:', error);
      throw error;
    }
  }

  // Cancelar una compra
  static async cancelCompra(idcompra: number): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🚫 Cancelando compra:', idcompra);

      const response = await fetch(`${this.baseURL}/compras/${idcompra}/cancelar`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al cancelar la compra');
      }

      console.log('✅ Compra cancelada:', result);
      return result;
    } catch (error) {
      console.error('❌ Error cancelando compra:', error);
      throw error;
    }
  }

  // Cancelar una reserva
  static async cancelReserva(idreserva: number): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🚫 Cancelando reserva:', idreserva);

      const response = await fetch(`${this.baseURL}/reservas/${idreserva}/cancelar`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al cancelar la reserva');
      }

      console.log('✅ Reserva cancelada:', result);
      return result;
    } catch (error) {
      console.error('❌ Error cancelando reserva:', error);
      throw error;
    }
  }

  // Alias para cancelarReserva (compatibilidad)
  static async cancelarReserva(idreserva: number): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🚫 Cancelando reserva:', idreserva);

      const response = await fetch(`${this.baseURL}/reservas/${idreserva}/cancelar`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
      });

      // Verificar si la respuesta es JSON válida
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('❌ Error del servidor al cancelar:', {
          status: response.status,
          statusText: response.statusText
        });
        throw new Error(`Error del servidor: ${response.status} - ${response.statusText}`);
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al cancelar la reserva');
      }

      console.log('✅ Reserva cancelada:', result);
      return result;
    } catch (error) {
      console.error('❌ Error cancelando reserva:', error);
      throw error;
    }
  }

  // Obtener compras de un cliente
  static async getComprasByCliente(idcliente: number) {
    try {
      console.log('📋 Obteniendo compras del cliente:', idcliente);

      const response = await fetch(`${this.baseURL}/compras/cliente/${idcliente}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al obtener compras');
      }

      console.log('✅ Compras obtenidas:', result);
      return result;
    } catch (error) {
      console.error('❌ Error obteniendo compras:', error);
      throw error;
    }
  }

  // Obtener reservas de un cliente
  static async getReservasByCliente(idcliente: number) {
    try {
      console.log('📋 Obteniendo reservas del cliente:', idcliente);

      const response = await fetch(`${this.baseURL}/reservas/cliente/${idcliente}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      }).catch(fetchError => {
        console.error('❌ Error de red al obtener reservas:', fetchError.message);
        throw new Error('No se pudo conectar al servidor. Verifique que el backend esté corriendo.');
      });

      console.log('📥 Respuesta del servidor:', {
        status: response.status,
        statusText: response.statusText,
        contentType: response.headers.get('content-type')
      });

      // Verificar si la respuesta es JSON válida
      const contentType = response.headers.get('content-type');
      
      // Si no hay content-type o no es JSON
      if (!contentType || !contentType.includes('application/json')) {
        const errorText = await response.text();
        console.error('❌ Respuesta no es JSON:', { 
          status: response.status, 
          statusText: response.statusText,
          contentType: contentType || 'No content-type',
          body: errorText.substring(0, 500) // Solo los primeros 500 caracteres
        });
        
        // Si el servidor devuelve 404, probablemente no hay reservas
        if (response.status === 404) {
          console.log('ℹ️ No se encontraron reservas para este cliente');
          return [];
        }
        
        // Si es 500, error del servidor
        if (response.status >= 500) {
          throw new Error('Error interno del servidor. Por favor, intente más tarde.');
        }
        
        throw new Error(`Error del servidor: ${response.status} - ${response.statusText}`);
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al obtener reservas');
      }

      console.log('✅ Reservas obtenidas:', result);
      
      // Si el resultado es un objeto vacío o no tiene reservas, devolver array vacío
      if (!result || (Array.isArray(result) && result.length === 0)) {
        console.log('ℹ️ No hay reservas para este cliente');
        return [];
      }
      
      return result;
    } catch (error) {
      console.error('❌ Error obteniendo reservas:', error);
      throw error;
    }
  }

  // Verificar y actualizar reservas vencidas
  static async verificarReservasVencidas(idcliente: number) {
    try {
      console.log('🕐 Verificando reservas vencidas para cliente:', idcliente);

      const response = await fetch(`${this.baseURL}/reservas/cliente/${idcliente}/verificar-vencidas`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
      }).catch(fetchError => {
        console.warn('⚠️ Error de red al verificar reservas vencidas:', fetchError.message);
        return null;
      });

      // Si hubo error de red, retornar respuesta segura
      if (!response) {
        return { success: false, message: 'Servicio temporalmente no disponible' };
      }

      // Verificar si la respuesta es JSON válida
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.warn('⚠️ Servicio de verificación no disponible:', response.status);
        return { success: false, message: 'Servicio temporalmente no disponible' };
      }

      const result = await response.json().catch(parseError => {
        console.warn('⚠️ Error parseando respuesta:', parseError.message);
        return { success: false, message: 'Error de comunicación' };
      });

      if (!response.ok) {
        console.warn('⚠️ Error verificando reservas vencidas:', result.error);
        return { success: false, message: result.error };
      }

      console.log('✅ Verificación de reservas vencidas completada:', result);
      return result;
    } catch (error) {
      console.error('❌ Error verificando reservas vencidas:', error);
      return { success: false, message: 'Error verificando reservas vencidas' };
    }
  }

  // Confirmar una reserva (convertirla a compra)
  static async confirmarReserva(
    idreserva: number,
    idmetodopago: number
  ): Promise<CompraResponse> {
    try {
      console.log('✅ Confirmando reserva:', { idreserva, idmetodopago });

      const response = await fetch(`${this.baseURL}/reservas/${idreserva}/confirmar`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ idmetodopago }),
      });

      // Intentar parsear el resultado primero
      let result;
      try {
        result = await response.json();
      } catch (parseError) {
        const errorText = await response.text();
        console.error('❌ Error parseando respuesta del servidor:', errorText);
        throw new Error(`Error del servidor: ${response.status}`);
      }

      if (!response.ok) {
        throw new Error(result.error || 'Error al confirmar la reserva');
      }

      console.log('✅ Reserva confirmada y convertida a compra:', result);
      return result;
    } catch (error) {
      console.error('❌ Error confirmando reserva:', error);
      throw error;
    }
  }
}

export default BookingService;
