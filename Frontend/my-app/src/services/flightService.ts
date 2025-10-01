// Services for Flight API calls

const API_BASE_URL = 'http://localhost:4000/api';

export interface Flight {
  idVuelo?: number;
  codigoVuelo: string;
  origen: string;
  destino: string;
  fechaSalida: string;
  horaSalida: string;
  fechaLlegada: string;
  horaLlegada: string;
  duracion: number;
  costo: number;
  tipo: 'nacional' | 'internacional';
  estado: 'disponible' | 'cancelado' | 'realizado' | 'completado';
  asientosTotales: number;
  asientosDisponibles: number;
  aerolinea: string;
  created_at?: string;
}

class FlightService {
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  // Mapear los campos de la API a nuestro formato esperado
  private mapFlightFromAPI(rawFlight: any): Flight {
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
      asientosTotales: rawFlight.asientostotales,
      asientosDisponibles: rawFlight.asientosdisponibles,
      aerolinea: rawFlight.aerolinea,
      created_at: rawFlight.created_at
    };
  }

  // Mapear nuestro formato al formato esperado por la API
  private mapFlightToAPI(flight: Partial<Flight>): any {
    const apiData: any = {};
    
    if (flight.codigoVuelo !== undefined) apiData.codigoVuelo = flight.codigoVuelo;
    if (flight.origen !== undefined) apiData.origen = flight.origen;
    if (flight.destino !== undefined) apiData.destino = flight.destino;
    if (flight.fechaSalida !== undefined) apiData.fechaSalida = flight.fechaSalida;
    if (flight.horaSalida !== undefined) apiData.horaSalida = flight.horaSalida;
    if (flight.fechaLlegada !== undefined) apiData.fechaLlegada = flight.fechaLlegada;
    if (flight.horaLlegada !== undefined) apiData.horaLlegada = flight.horaLlegada;
    if (flight.duracion !== undefined) apiData.duracion = flight.duracion;
    if (flight.costo !== undefined) apiData.costo = flight.costo;
    if (flight.tipo !== undefined) apiData.tipo = flight.tipo;
    if (flight.estado !== undefined) apiData.estado = flight.estado;
    if (flight.asientosTotales !== undefined) apiData.asientosTotales = flight.asientosTotales;
    if (flight.asientosDisponibles !== undefined) apiData.asientosDisponibles = flight.asientosDisponibles;
    if (flight.aerolinea !== undefined) apiData.aerolinea = flight.aerolinea;
    
    return apiData;
  }

  async getAllFlights(): Promise<Flight[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/vuelos`);
      
      if (!response.ok) {
        throw new Error(`Error fetching flights: ${response.statusText}`);
      }
      
      const rawFlights = await response.json();
      return rawFlights.map((flight: any) => this.mapFlightFromAPI(flight));
    } catch (error) {
      console.error('Error in getAllFlights:', error);
      throw error;
    }
  }

  async getFlightById(id: number): Promise<Flight> {
    try {
      const response = await fetch(`${API_BASE_URL}/vuelos/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Vuelo no encontrado');
        }
        throw new Error(`Error fetching flight: ${response.statusText}`);
      }
      
      const rawFlight = await response.json();
      return this.mapFlightFromAPI(rawFlight);
    } catch (error) {
      console.error('Error in getFlightById:', error);
      throw error;
    }
  }

  async createFlight(flightData: Omit<Flight, 'idVuelo' | 'created_at'>): Promise<Flight> {
    try {
      const apiData = this.mapFlightToAPI(flightData);
      const response = await fetch(`${API_BASE_URL}/vuelos`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(apiData)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error creating flight: ${response.statusText}`);
      }

      const rawFlight = await response.json();
      return this.mapFlightFromAPI(rawFlight);
    } catch (error) {
      console.error('Error in createFlight:', error);
      throw error;
    }
  }

  async updateFlight(id: number, flightData: Partial<Omit<Flight, 'idVuelo' | 'created_at'>>): Promise<Flight> {
    try {
      const apiData = this.mapFlightToAPI(flightData);
      const response = await fetch(`${API_BASE_URL}/vuelos/${id}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(apiData)
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Vuelo no encontrado');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error updating flight: ${response.statusText}`);
      }

      const rawFlight = await response.json();
      return this.mapFlightFromAPI(rawFlight);
    } catch (error) {
      console.error('Error in updateFlight:', error);
      throw error;
    }
  }

  async deleteFlight(id: number): Promise<Flight> {
    try {
      const response = await fetch(`${API_BASE_URL}/vuelos/${id}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Vuelo no encontrado');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error deleting flight: ${response.statusText}`);
      }

      const rawFlight = await response.json();
      return this.mapFlightFromAPI(rawFlight);
    } catch (error) {
      console.error('Error in deleteFlight:', error);
      throw error;
    }
  }

  // Utilidad para generar códigos de vuelo automáticos
  generateFlightCode(tipo: 'nacional' | 'internacional'): string {
    const prefix = tipo === 'nacional' ? 'VV' : 'VVI';
    const random = Math.floor(Math.random() * 9000) + 1000; // 4 dígitos
    return `${prefix}${random}`;
  }

  // Utilidad para validar datos de vuelo
  validateFlightData(flightData: Partial<Flight>): string[] {
    const errors: string[] = [];

    if (!flightData.codigoVuelo?.trim()) {
      errors.push('Código de vuelo es requerido');
    }

    if (!flightData.origen?.trim()) {
      errors.push('Ciudad de origen es requerida');
    }

    if (!flightData.destino?.trim()) {
      errors.push('Ciudad de destino es requerida');
    }

    if (!flightData.fechaSalida) {
      errors.push('Fecha de salida es requerida');
    }

    if (!flightData.horaSalida) {
      errors.push('Hora de salida es requerida');
    }

    if (!flightData.fechaLlegada) {
      errors.push('Fecha de llegada es requerida');
    }

    if (!flightData.horaLlegada) {
      errors.push('Hora de llegada es requerida');
    }

    if (!flightData.duracion || flightData.duracion <= 0) {
      errors.push('Duración debe ser mayor a 0 minutos');
    }

    if (!flightData.costo || flightData.costo <= 0) {
      errors.push('Costo debe ser mayor a 0');
    }

    if (!flightData.asientosTotales || flightData.asientosTotales <= 0) {
      errors.push('Asientos totales debe ser mayor a 0');
    }

    if (flightData.asientosDisponibles !== undefined && flightData.asientosDisponibles < 0) {
      errors.push('Asientos disponibles no puede ser negativo');
    }

    if (flightData.asientosDisponibles !== undefined && 
        flightData.asientosTotales !== undefined && 
        flightData.asientosDisponibles > flightData.asientosTotales) {
      errors.push('Asientos disponibles no puede ser mayor a asientos totales');
    }

    if (!flightData.aerolinea?.trim()) {
      errors.push('Aerolínea es requerida');
    }

    // Validar fechas
    if (flightData.fechaSalida && flightData.fechaLlegada) {
      const fechaSalida = new Date(flightData.fechaSalida);
      const fechaLlegada = new Date(flightData.fechaLlegada);
      
      if (fechaLlegada < fechaSalida) {
        errors.push('Fecha de llegada no puede ser anterior a la fecha de salida');
      }
    }

    return errors;
  }
}

// Export singleton instance
export const flightService = new FlightService();
export default flightService;