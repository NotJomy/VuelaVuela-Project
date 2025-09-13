// API service for VuelaVuela backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

// Datos para crear cliente
export interface CreateClientData {
  cedula: number;                 // nuevo campo
  usuario: string;                // nuevo campo
  nombre: string;
  apellido: string;
  correo: string;
  password: string;              // Cambiar de contraseña a password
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
    console.log('🚀 === INICIANDO CREACIÓN DE CLIENTE ===');
    console.log('📦 Datos del cliente recibidos:', clientData);
    console.log('🖼️ Archivo de imagen:', imageFile ? `${imageFile.name} (${imageFile.size} bytes)` : 'No hay imagen');
    
    const formData = new FormData();

    // Agregar datos del cliente con logs detallados
    Object.entries(clientData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        console.log(`✅ Agregando ${key}: "${value}" (tipo: ${typeof value})`);
        formData.append(key, value.toString());
      } else {
        console.warn(`⚠️ Campo ${key} es null/undefined:`, value);
      }
    });

    // Verificación específica de campos críticos
    console.log('🔍 Verificación de campos críticos:');
    console.log('  - cedula:', formData.get('cedula'));
    console.log('  - usuario:', formData.get('usuario'));
    console.log('  - contraseña:', formData.get('contraseña'));
    console.log('  - correo:', formData.get('correo'));

    // Agregar imagen si existe
    if (imageFile) {
      formData.append('imagen', imageFile);
      console.log('🖼️ Imagen agregada al FormData');
    }

    // Mostrar TODOS los datos que se van a enviar
    console.log('📋 === CONTENIDO COMPLETO DEL FORMDATA ===');
    for (let [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`  ${key}: [FILE] ${value.name} (${value.size} bytes)`);
      } else {
        console.log(`  ${key}: "${value}"`);
      }
    }

    const url = `${API_BASE_URL}/clientes`;
    console.log('🌐 URL de destino:', url);

    try {
      console.log('📡 Enviando petición POST...');
      
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
        // No agregar headers de Content-Type para FormData
      });

      console.log('📡 Respuesta recibida:');
      console.log('  - Status:', response.status);
      console.log('  - StatusText:', response.statusText);
      console.log('  - Headers:', Object.fromEntries(response.headers.entries()));

      // Leer el cuerpo de la respuesta sin importar si es error o éxito
      const responseText = await response.text();
      console.log('📄 Cuerpo de respuesta (texto):', responseText);

      if (!response.ok) {
        let errorData;
        try {
          errorData = JSON.parse(responseText);
          console.log('❌ Error parseado como JSON:', errorData);
        } catch (parseError) {
          console.log('❌ No se pudo parsear como JSON, usando texto plano');
          errorData = { message: responseText || `HTTP ${response.status}: ${response.statusText}` };
        }
        
        throw new Error(errorData.message || errorData.error || `Error ${response.status}`);
      }

      // Parsear respuesta exitosa
      let successData;
      try {
        successData = JSON.parse(responseText);
        console.log('✅ Respuesta exitosa parseada:', successData);
      } catch (parseError) {
        console.error('❌ Error al parsear respuesta exitosa:', parseError);
        throw new Error('Respuesta del servidor no es JSON válido');
      }

      return successData;
      
    } catch (error) {
      console.error('💥 Error en createClient:', error);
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
        password: registrationData.password,  // Cambiar de contraseña a password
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
