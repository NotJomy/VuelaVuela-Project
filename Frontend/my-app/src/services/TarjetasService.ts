// Servicio para manejar las operaciones de tarjetas
class TarjetasService {
  private static baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  // Crear nueva tarjeta
  static async crearTarjeta(tarjetaData: {
    idcliente: number;
    nombre_tarjeta: string;
    numerotarjeta: string;
    fechavencimiento: string; // MM/YY
    titular: string;
    banco: string;
    cvv: string;
    estilo_tarjeta: string;
  }) {
    try {
      const response = await fetch(`${this.baseURL}/tarjetas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tarjetaData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al crear la tarjeta');
      }

      return data;
    } catch (error) {
      console.error('Error en crearTarjeta:', error);
      throw error;
    }
  }

  // Obtener tarjetas de un cliente
  static async obtenerTarjetas(idcliente: number) {
    try {
      const response = await fetch(`${this.baseURL}/tarjetas/cliente/${idcliente}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al obtener las tarjetas');
      }

      return data;
    } catch (error) {
      console.error('Error en obtenerTarjetas:', error);
      throw error;
    }
  }

  // Eliminar tarjeta
  static async eliminarTarjeta(idmetodo: number) {
    try {
      const response = await fetch(`${this.baseURL}/tarjetas/${idmetodo}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al eliminar la tarjeta');
      }

      return data;
    } catch (error) {
      console.error('Error en eliminarTarjeta:', error);
      throw error;
    }
  }
}

export default TarjetasService;