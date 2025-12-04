// Services for Flight API calls

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
    ? 'https://vuelavuela-project.onrender.com/api' 
    : 'http://localhost:4000/api');

export interface Asiento {
  nombre: string;
  estado: 'disponible' | 'reservado' | 'ocupado';
}

export interface AsientosStats {
  total: number;
  disponibles: number;
  reservados: number;
  ocupados: number;
}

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
  asientosTotales?: number; // Mantenido para compatibilidad
  asientosDisponibles?: number; // Mantenido para compatibilidad
  clase?: 'estandar' | 'business'; // Opcional porque se eliminó de la BD
  asientos?: Asiento[]; // Nueva estructura JSON
  asientosStats?: AsientosStats; // Estadísticas calculadas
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
    // Parsear asientos JSON si existe
    let asientos: Asiento[] | undefined;
    let asientosStats: AsientosStats | undefined;
    
    if (rawFlight.asientos) {
      try {
        asientos = typeof rawFlight.asientos === 'string' 
          ? JSON.parse(rawFlight.asientos) 
          : rawFlight.asientos;
        
        // Calcular estadísticas de asientos
        if (asientos) {
          asientosStats = {
            total: asientos.length,
            disponibles: asientos.filter(a => a.estado === 'disponible').length,
            reservados: asientos.filter(a => a.estado === 'reservado').length,
            ocupados: asientos.filter(a => a.estado === 'ocupado').length
          };
        }
      } catch (error) {
        console.warn('Error parsing asientos JSON:', error);
      }
    }
    
    // Si viene asientosStats del backend, usar esos
    if (rawFlight.asientosStats) {
      asientosStats = rawFlight.asientosStats;
    }
    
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
      // Compatibilidad con estructura antigua
      asientosTotales: rawFlight.asientostotales || asientosStats?.total,
      asientosDisponibles: rawFlight.asientosdisponibles || asientosStats?.disponibles,
      clase: rawFlight.clase || 'estandar',
      // Nueva estructura
      asientos,
      asientosStats,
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
    
    // Nota: No enviamos asientosTotales, asientosDisponibles, clase porque
    // ahora se manejan automáticamente con el sistema JSON de asientos
    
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

    if (!flightData.tipo) {
      errors.push('Tipo de vuelo es requerido');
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

  // =========================================================================
  // MÉTODOS PARA MANEJO DE ASIENTOS JSON
  // =========================================================================

  /**
   * Obtener asientos de un vuelo específico
   */
  async getAsientos(vueloId: number): Promise<{ asientos: Asiento[]; stats: AsientosStats }> {
    try {
      const response = await fetch(`${API_BASE_URL}/vuelos/${vueloId}/asientos`);
      
      if (!response.ok) {
        throw new Error(`Error fetching asientos: ${response.statusText}`);
      }
      
      const data = await response.json();
      return {
        asientos: data.asientos,
        stats: data.stats
      };
    } catch (error) {
      console.error('Error in getAsientos:', error);
      throw error;
    }
  }

  /**
   * Actualizar estado de un asiento específico
   */
  async updateAsiento(vueloId: number, nombreAsiento: string, estado: 'disponible' | 'reservado' | 'ocupado'): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/vuelos/${vueloId}/asientos`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          nombreAsiento,
          estado
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error updating asiento: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error in updateAsiento:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas de asientos de un vuelo
   */
  async getAsientosStats(vueloId: number): Promise<AsientosStats> {
    try {
      const response = await fetch(`${API_BASE_URL}/vuelos/${vueloId}/asientos/stats`);
      
      if (!response.ok) {
        throw new Error(`Error fetching asientos stats: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.stats;
    } catch (error) {
      console.error('Error in getAsientosStats:', error);
      throw error;
    }
  }

  /**
   * Buscar un asiento específico por nombre
   */
  findAsiento(asientos: Asiento[], nombreAsiento: string): Asiento | undefined {
    return asientos.find(asiento => asiento.nombre === nombreAsiento);
  }

  /**
   * Filtrar asientos por estado
   */
  filterAsientosByEstado(asientos: Asiento[], estado: 'disponible' | 'reservado' | 'ocupado'): Asiento[] {
    return asientos.filter(asiento => asiento.estado === estado);
  }

  /**
   * Obtener capacidad automática según tipo de vuelo
   */
  getCapacidadByTipo(tipo: 'nacional' | 'internacional'): number {
    return tipo === 'nacional' ? 150 : 250;
  }
}

// Export singleton instance
export const flightService = new FlightService();
export default flightService;