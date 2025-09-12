// API service for VuelaVuela backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

// Datos para crear cliente
export interface CreateClientData {
  cedula: number;                 // nuevo campo
  usuario: string;                // nuevo campo
  nombre: string;
  apellido: string;
  correo: string;
  contraseña: string;
  fechaNacimiento: string;
  genero: string;
  direccionFacturacion: string;
  telefono: string;
  pais: string;
  ciudad: string;
  codigoPostal: string;
  imagen?: string | null;
}

// Cliente desde backend
export interface Client {
  idcliente: number;
  cedula: number;
  usuario: string;
  nombre: string;
  apellido: string;
  correo: string;
  fechaNacimiento: string;
  genero: string;
  direccionFacturacion: string;
  telefono: string;
  pais: string;
  ciudad: string;
  codigoPostal: string;
  imagen?: Buffer | null;
  activo: boolean;
}

// Datos del registro (frontend form)
export interface RegistrationData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  birthDate: string;
  gender: string;
  birthCountry: string;

  // Datos extra
  cedula: number;    // nuevo
  username: string;  // nuevo

  // Client-specific
  address: string;
  phone: string;
  city: string;
  postalCode: string;
  profileImage?: string;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Crear cliente
  async createClient(clientData: CreateClientData, imageFile?: File): Promise<Client> {
    const formData = new FormData();

    // Agregar datos del cliente
    Object.entries(clientData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    // Agregar imagen si existe
    if (imageFile) {
      formData.append('imagen', imageFile);
    }

    const url = `${API_BASE_URL}/clientes`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed in createClient:', error);
      throw error;
    }
  }

  // Registro de cliente (antes era user+client, ahora solo cliente)
  async registerClient(registrationData: RegistrationData, imageFile?: File) {
    try {
      const clientData: CreateClientData = {
        cedula: registrationData.cedula,
        usuario: registrationData.username,
        nombre: registrationData.firstName,
        apellido: registrationData.lastName,
        correo: registrationData.email,
        contraseña: registrationData.password,
        fechaNacimiento: registrationData.birthDate,
        genero: registrationData.gender,
        direccionFacturacion: registrationData.address,
        telefono: registrationData.phone,
        pais: registrationData.birthCountry,
        ciudad: registrationData.city,
        codigoPostal: registrationData.postalCode,
      };

      const client = await this.createClient(clientData, imageFile);

      return {
        client,
        success: true,
        message: 'Registro completado exitosamente',
      };
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  }
}

export const apiService = new ApiService();
export default apiService;
