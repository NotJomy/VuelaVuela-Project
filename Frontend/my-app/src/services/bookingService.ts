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
  private static baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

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
        fechareserva: new Date().toISOString(),
        vigencia: 24, // 24 horas
        totalreserva: total,
        estado: 'activa',
        codigoreserva,
        viajeros,
        clase,
      };

      const response = await fetch(`${this.baseURL}/booking/reservas`, {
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

      const response = await fetch(`${this.baseURL}/booking/reservas/${idreserva}/cancelar`, {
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
      console.log('� Obteniendo reservas del cliente:', idcliente);

      const response = await fetch(`${this.baseURL}/booking/reservas/cliente/${idcliente}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al obtener reservas');
      }

      console.log('✅ Reservas obtenidas:', result);
      return result;
    } catch (error) {
      console.error('❌ Error obteniendo reservas:', error);
      throw error;
    }
  }

  // Confirmar una reserva (convertirla a compra)
  static async confirmarReserva(
    idreserva: number,
    idmetodopago: number
  ): Promise<CompraResponse> {
    try {
      console.log('✅ Confirmando reserva:', { idreserva, idmetodopago });

      const response = await fetch(`${this.baseURL}/booking/reservas/${idreserva}/confirmar`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ idmetodopago }),
      });

      const result = await response.json();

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
