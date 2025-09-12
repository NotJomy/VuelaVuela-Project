// API service for VuelaVuela backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface CreateUserData {
  nombre: string;
  apellido: string;
  correo: string;
  contraseña: string;
  fechaNacimiento: string;
  genero: string;
  tipoUsuario?: string;
}

export interface CreateClientData {
  idUsuario: number;
  direccionFacturacion: string;
  telefono: string;
  pais: string;
  ciudad: string;
  codigoPostal: string;
  imagen?: string | null;
}

export interface User {
  idusuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  fechanacimiento: string;
  genero: string;
  tipousuario: string;
  activo: boolean;
}

export interface Client {
  idusuario: number;
  direccionfacturacion: string;
  telefono: string;
  pais: string;
  ciudad: string;
  codigopostal: string;
  imagen?: Buffer | null;
}

export interface RegistrationData {
  // User data
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  birthDate: string;
  gender: string;
  birthCountry: string;
  
  // Client data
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

  // Create a new user
  async createUser(userData: CreateUserData): Promise<User> {
    return this.request<User>('/usuarios', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Create a new client
  async createClient(clientData: CreateClientData, imageFile?: File): Promise<Client> {
    const formData = new FormData();
    
    // Add all client data to FormData
    Object.entries(clientData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    // Add image if provided
    if (imageFile) {
      formData.append('imagen', imageFile);
    }

    const config: RequestInit = {
      method: 'POST',
      body: formData,
      // Don't set Content-Type for FormData, let browser set it
      //headers: {},
    };

    const url = `${API_BASE_URL}/clientes`;
    
    try {
      const response = await fetch(url, config);
      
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

  // Complete registration (user + client)
  async registerUserAndClient(registrationData: RegistrationData, imageFile?: File) {
    try {
      // Step 1: Create user
      const userData: CreateUserData = {
        nombre: registrationData.firstName,
        apellido: registrationData.lastName,
        correo: registrationData.email,
        contraseña: registrationData.password,
        fechaNacimiento: registrationData.birthDate,
        genero: registrationData.gender,
        tipoUsuario: 'cliente'
      };

      const user = await this.createUser(userData);

      // Step 2: Create client with the user ID
      const clientData: CreateClientData = {
        idUsuario: user.idusuario, // Assuming the backend returns idusuario
        direccionFacturacion: registrationData.address,
        telefono: registrationData.phone,
        pais: registrationData.birthCountry,
        ciudad: registrationData.city,
        codigoPostal: registrationData.postalCode,
      };

      const client = await this.createClient(clientData, imageFile);

      return {
        user,
        client,
        success: true,
        message: 'Registro completado exitosamente'
      };

    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  }
}

export const apiService = new ApiService();
export default apiService;
