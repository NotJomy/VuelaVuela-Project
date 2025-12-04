// Service for Cart API calls

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
    ? 'https://vuelavuela-project.onrender.com/api' 
    : 'http://localhost:4000/api');

export interface CartItem {
  idVuelo: number;
  passengers: number;
  // Información del vuelo que se cargará dinámicamente
  codigoVuelo?: string;
  origen?: string;
  destino?: string;
  fechaSalida?: string;
  horaSalida?: string;
  fechaLlegada?: string;
  horaLlegada?: string;
  duracion?: string;
  costo?: number;
  tipo?: string;
  clase?: string;
  image?: string; // URL de imagen por defecto o basada en destino
}

export interface CartResponse {
  carrito: CartItem[];
}

class CartService {
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  // Obtener carrito del cliente
  async getCart(clienteId: number): Promise<CartItem[]> {
    try {
      console.log('🛒 Obteniendo carrito para cliente:', clienteId);
      
      const response = await fetch(`${API_BASE_URL}/clientes/${clienteId}/carrito`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Cliente no encontrado');
        }
        throw new Error(`Error obteniendo carrito: ${response.statusText}`);
      }
      
      const data: CartResponse = await response.json();
      console.log('🛒 Carrito obtenido:', data.carrito);
      return data.carrito || [];
    } catch (error) {
      console.error('❌ Error en getCart:', error);
      throw error;
    }
  }

  // Actualizar carrito completo
  async updateCart(clienteId: number, carrito: CartItem[]): Promise<CartItem[]> {
    try {
      console.log('🛒 Actualizando carrito para cliente:', clienteId);
      console.log('🛒 Nuevo carrito:', carrito);
      
      const response = await fetch(`${API_BASE_URL}/clientes/${clienteId}/carrito`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ carrito })
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Error ${response.status}: ${errorText}`);
        
        if (response.status === 404) {
          throw new Error('Cliente no encontrado');
        }
        if (response.status === 401) {
          throw new Error('No autorizado - token expirado');
        }
        throw new Error(`Error actualizando carrito: ${response.status} - ${errorText}`);
      }
      
      const data = await response.json();
      console.log('✅ Carrito actualizado:', data.carrito);
      return data.carrito;
    } catch (error) {
      console.error('❌ Error en updateCart:', error);
      // Si es un error de red, dar un mensaje más específico
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error('Error de conexión - verifique su conexión a internet');
      }
      throw error;
    }
  }

  // Agregar vuelo al carrito
  async addToCart(clienteId: number, vueloItem: CartItem): Promise<CartItem[]> {
    try {
      console.log('🛒 Agregando al carrito para cliente:', clienteId);
      console.log('✈️ Vuelo a agregar:', vueloItem);
      
      const response = await fetch(`${API_BASE_URL}/clientes/${clienteId}/carrito/vuelo`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(vueloItem)
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Cliente no encontrado');
        }
        throw new Error(`Error agregando al carrito: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Vuelo agregado al carrito:', data.carrito);
      return data.carrito;
    } catch (error) {
      console.error('❌ Error en addToCart:', error);
      throw error;
    }
  }

  // Remover vuelo del carrito
  async removeFromCart(clienteId: number, vueloId: number): Promise<CartItem[]> {
    try {
      console.log('🛒 Removiendo del carrito para cliente:', clienteId);
      console.log('✈️ ID del vuelo a remover:', vueloId);
      
      const response = await fetch(`${API_BASE_URL}/clientes/${clienteId}/carrito/vuelo/${vueloId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Cliente no encontrado');
        }
        throw new Error(`Error removiendo del carrito: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Vuelo removido del carrito:', data.carrito);
      return data.carrito;
    } catch (error) {
      console.error('❌ Error en removeFromCart:', error);
      throw error;
    }
  }

  // Limpiar carrito completo
  async clearCart(clienteId: number): Promise<CartItem[]> {
    try {
      console.log('🛒 Limpiando carrito para cliente:', clienteId);
      
      const response = await fetch(`${API_BASE_URL}/clientes/${clienteId}/carrito`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Cliente no encontrado');
        }
        throw new Error(`Error limpiando carrito: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Carrito limpiado:', data.carrito);
      return data.carrito;
    } catch (error) {
      console.error('❌ Error en clearCart:', error);
      throw error;
    }
  }

  // Función helper para generar imagen por destino
  getDestinationImage(destino: string): string {
    const imageMap: Record<string, string> = {
      'Frankfurt': 'https://images.unsplash.com/photo-1578746401323-f997c71f4096?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJ1JTIwYWVyaWFsJTIwdmlld3xlbnwxfHx8fDE3NTkzMzA0MzV8MA&ixlib=rb-4.1.0&q=80&w=1080',
      'San Francisco': 'https://images.unsplash.com/photo-1670351502052-458736107ce1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzYW4lMjBmcmFuY2lzY28lMjBnb2xkZW4lMjBnYXRlfGVufDF8fHx8MTc1OTIzNzgyOXww&ixlib=rb-4.1.0&q=80&w=1080',
      'Bogotá': 'https://images.unsplash.com/photo-1706417391330-f35673bb0b27?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxib2dvdGElMjBjb2xvbWJpYSUyMGNpdHl8ZW58MXx8fHwxNzU5MzMwNDM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
      'Medellín': 'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWRlbGxpbiUyMGNvbG9tYmlhfGVufDF8fHx8MTc1OTMzMDQzNXww&ixlib=rb-4.1.0&q=80&w=1080',
      'Cali': 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYWxpJTIwY29sb21iaWF8ZW58MXx8fHwxNzU5MzMwNDM1fDA&ixlib=rb-4.1.0&q=80&w=1080'
    };
    
    return imageMap[destino] || 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwbGFuZXxlbnwxfHx8fDE3NTkzMzA0MzV8MA&ixlib=rb-4.1.0&q=80&w=1080';
  }

  // Función helper para formatear la duración
  formatDuration(duracionMinutos: number): string {
    const horas = Math.floor(duracionMinutos / 60);
    const minutos = duracionMinutos % 60;
    
    if (horas === 0) {
      return `${minutos}m`;
    } else if (minutos === 0) {
      return `${horas}h`;
    } else {
      return `${horas}h ${minutos}m`;
    }
  }
}

// Exportar una instancia única del servicio
export const cartService = new CartService();