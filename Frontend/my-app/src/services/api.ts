// API service for VuelaVuela backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
    ? 'https://vuelavuela-project.onrender.com/api' 
    : 'http://localhost:4000/api');

// Datos de login
export interface LoginData {
  usuario: string;
  contrasena: string;
}

// Respuesta de login unificada
export interface LoginResponse {
  success: boolean;
  message?: string;
  // Para clientes
  cliente?: Client;
  // Para root/admin
  token?: string;
  userType?: 'root' | 'admin' | 'cliente';
  // Para admin - incluir datos completos del admin
  admin?: Admin;
}

// Datos para crear admin
export interface CreateAdminData {
  cedula: number;
  usuario: string;
  nombre: string;
  apellido: string;
  correo: string;
  contrasena: string;
  fechaNacimiento: string;
  genero: string;
  direccionFacturacion: string;
  pais: string;
  estado?: string;
  ciudad?: string;
  imagen?: string | null;
}

// Admin desde backend
export interface Admin {
  idadmin: number;
  cedula: number;
  usuario: string;
  nombre: string;
  apellido: string;
  correo: string;
  fechaNacimiento: string;
  genero: string;
  direccionFacturacion: string;
  pais: string;
  imagen?: Buffer | null;
  activo: boolean;
}

// Interfaces para recuperación de contraseña
export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}

export interface VerifyCodeRequest {
  email: string;
  code: string;
}

export interface VerifyCodeResponse {
  success: boolean;
  message: string;
  resetToken?: string;
  expiresAt?: string;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
  resetToken?: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
  userType?: string;
}

// Interfaces para vuelos
export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  availableSeats: number;
  class: string;
  departureDate?: string;
  arrivalDate?: string;
}

export interface FlightSearchResponse {
  searchCriteria: {
    origin: string;
    destination: string;
    departureDate: string;
    returnDate: string;
    passengers: string;
  };
  outboundFlights: Flight[];
  returnFlights: Flight[];
  summary: {
    outboundCount: number;
    returnCount: number;
    hasResults: boolean;
  };
}

// Datos para crear cliente
export interface CreateClientData {
  cedula: number;
  usuario: string;
  nombre: string;
  apellido: string;
  correo: string;
  contrasena: string;            // Cambiar de password a contrasena para coincidir con DB
  fechaNacimiento: string;
  genero: string;
  direccionFacturacion: string;
  pais: string;
  estado?: string;
  ciudad?: string;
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
  pais: string;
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
  birthState?: string;
  birthCity?: string;

  // Datos extra
  cedula: number;
  username: string;

  // Client-specific
  address: string;
  profileImage?: string;
}

class ApiService {
  // Verificar si el token JWT está expirado
  private isTokenExpired(token: string): boolean {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const decoded = JSON.parse(jsonPayload);
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Si no tiene exp, considerarlo válido (para tokens legacy)
      if (!decoded.exp) {
        return false;
      }
      
      return decoded.exp < currentTime;
    } catch (error) {
      console.error('Error verificando expiración del JWT:', error);
      return true; // Si hay error, considerarlo expirado por seguridad
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    // Obtener token del localStorage si existe
    const token = localStorage.getItem('vuelavuela_token');
    
    // Verificar si el token está expirado antes de hacer la petición
    if (token && token.includes('.') && token.split('.').length === 3) {
      if (this.isTokenExpired(token)) {
        console.log('🚫 Token expirado detectado en API call, limpiando localStorage');
        localStorage.removeItem('vuelavuela_user');
        localStorage.removeItem('vuelavuela_token');
        
        // Redirigir al home
        if (typeof window !== 'undefined') {
          window.location.href = '/';
        }
        
        throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
      }
    }
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
          console.log('❌ Error response data:', errorData);
          console.log('❌ Status code:', response.status);
          console.log('❌ Endpoint:', endpoint);
        } catch (parseError) {
          console.log('❌ No se pudo parsear error response');
          throw new Error(`Error de conexión: HTTP ${response.status}`);
        }

        // Manejar errores específicos por código de estado
        if (response.status === 401) {
          // Si es un error de token expirado o inválido en llamadas autenticadas
          const token = localStorage.getItem('vuelavuela_token');
          if (token && endpoint !== '/auth/login') {
            console.log('🚫 Error 401 recibido en llamada autenticada, limpiando sesión');
            localStorage.removeItem('vuelavuela_user');
            localStorage.removeItem('vuelavuela_token');
            
            // Redirigir al home
            if (typeof window !== 'undefined') {
              window.location.href = '/';
            }
            
            throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
          }
          
          // Para el endpoint de login, usar mensaje genérico de seguridad
          if (endpoint === '/auth/login') {
            console.log('🔑 Error en login endpoint, usando mensaje genérico de seguridad');
            throw new Error('Credenciales incorrectas');
          }
          
          throw new Error(errorData.error || 'Credenciales incorrectas');
        } else if (response.status === 404) {
          if (endpoint === '/auth/login') {
            throw new Error('Credenciales incorrectas');
          }
          throw new Error('Usuario no registrado');
        } else if (response.status === 500) {
          if (endpoint === '/auth/login') {
            throw new Error('Credenciales incorrectas');
          }
          throw new Error('Error del servidor. Intenta de nuevo.');
        } else if (response.status === 400) {
          // Errores de validación o datos incorrectos
          const errorMessage = errorData.error || errorData.message || '';
          if (endpoint === '/auth/login') {
            throw new Error('Credenciales incorrectas');
          }
          throw new Error(errorMessage || 'Datos inválidos');
        }

        // Error genérico para otros códigos de estado - para login siempre usar mensaje genérico
        if (endpoint === '/auth/login') {
          throw new Error('Credenciales incorrectas');
        }
        
        const errorMessage = errorData.error || errorData.message || `Error ${response.status}`;
        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Login unificado (root, admin, cliente)
  async login(loginData: LoginData): Promise<LoginResponse> {
    console.log('🔐 === INICIANDO LOGIN UNIFICADO ===');
    console.log('📦 Datos de login:', loginData);

    try {
      const response = await this.request<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginData),
      });

      console.log('✅ Login exitoso:', response);
      return response;
    } catch (error) {
      console.error('❌ Error en login final:', error);
      // Simplemente re-lanzar el error que ya fue procesado en request()
      throw error;
    }
  }

  // Crear administrador
  async createAdmin(adminData: CreateAdminData, imageFile?: File): Promise<Admin> {
    console.log('🚀 === INICIANDO CREACIÓN DE ADMINISTRADOR ===');
    console.log('📦 Datos del admin recibidos:', adminData);
    console.log('🖼️ Archivo de imagen:', imageFile ? `${imageFile.name} (${imageFile.size} bytes)` : 'No hay imagen');
    
    const formData = new FormData();

    // Agregar datos del admin con logs detallados
    Object.entries(adminData).forEach(([key, value]) => {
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
    console.log('  - contrasena:', formData.get('contrasena'));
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

    const url = `${API_BASE_URL}/admins`;
    console.log('🌐 URL de destino:', url);

    try {
      console.log('📡 Enviando petición POST...');
      
      // Obtener token del localStorage para autenticación
      const token = localStorage.getItem('vuelavuela_token');
      console.log('🔑 Token encontrado:', token ? 'Sí' : 'No');
      
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
        // No agregar Content-Type para FormData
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
      console.error('💥 Error en createAdmin:', error);
      throw error;
    }
  }

  // Registro de administrador
  async registerAdmin(registrationData: RegistrationData, imageFile?: File) {
    try {
      const adminData: CreateAdminData = {
        cedula: registrationData.cedula,
        usuario: registrationData.username,
        nombre: registrationData.firstName,
        apellido: registrationData.lastName,
        correo: registrationData.email,
        contrasena: registrationData.password,
        fechaNacimiento: registrationData.birthDate,
        genero: registrationData.gender,
        direccionFacturacion: registrationData.address,
        pais: registrationData.birthCountry,
        estado: registrationData.birthState,
        ciudad: registrationData.birthCity,
      };

      const admin = await this.createAdmin(adminData, imageFile);

      return {
        admin,
        success: true,
        message: 'Administrador registrado exitosamente',
      };
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  }

  //Obtener lista de administradores
  async getAdmins(): Promise<Admin[]> {
    console.log('📋 === OBTENIENDO LISTA DE ADMINISTRADORES ===');
    
    try {
      const response = await this.request<Admin[]>('/admins', {
        method: 'GET'
      });

      console.log('✅ Lista de administradores obtenida:', response);
      return response;
      
    } catch (error) {
      console.error('❌ Error al obtener administradores:', error);
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Error al obtener la lista de administradores'
      );
    }
  }


  //Borrar admin
  async deleteAdmin(id:number):Promise<void> {
    await this.request(`/admins/${id}`,{
      method: 'DELETE',
    });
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
    console.log('  - contrasena:', formData.get('contrasena'));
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
        contrasena: registrationData.password,
        fechaNacimiento: registrationData.birthDate,
        genero: registrationData.gender,
        direccionFacturacion: registrationData.address,
        pais: registrationData.birthCountry,
        estado: registrationData.birthState,
        ciudad: registrationData.birthCity,
      };

      const client = await this.createClient(clientData, imageFile);

      return {
        client,
        success: true,
        message: 'Registro completado exitosamente',
      };
    } catch (error) {
      console.error('Registration failed:', error);
      
      // Si el error original tiene información estructurada, la preservamos
      if ((error as any).apiResponse) {
        // Crear un nuevo error que preserve la respuesta estructurada
        const enhancedError = new Error(error instanceof Error ? error.message : String(error));
        (enhancedError as any).apiResponse = (error as any).apiResponse;
        throw enhancedError;
      }
      
      throw error;
    }
  }

  // === MÉTODOS PARA RECUPERACIÓN DE CONTRASEÑA ===

  // Paso 1: Solicitar código de recuperación
  async forgotPassword(data: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    console.log('🔐 === SOLICITANDO RECUPERACIÓN DE CONTRASEÑA ===');
    console.log('📧 Email:', data.email);

    try {
      const response = await this.request<ForgotPasswordResponse>('/recovery/forgot-password', {
        method: 'POST',
        body: JSON.stringify(data)
      });

      console.log('✅ Solicitud de recuperación enviada:', response);
      return response;

    } catch (error) {
      console.error('❌ Error en solicitud de recuperación:', error);
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Error al solicitar recuperación de contraseña'
      );
    }
  }

  // Paso 2: Verificar código de seguridad
  async verifyRecoveryCode(data: VerifyCodeRequest): Promise<VerifyCodeResponse> {
    console.log('🔍 === VERIFICANDO CÓDIGO DE RECUPERACIÓN ===');
    console.log('📧 Email:', data.email);
    console.log('🔢 Código:', data.code);

    try {
      const response = await this.request<VerifyCodeResponse>('/recovery/verify-code', {
        method: 'POST',
        body: JSON.stringify(data)
      });

      console.log('✅ Código verificado:', response);
      return response;

    } catch (error) {
      console.error('❌ Error verificando código:', error);
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Error al verificar el código'
      );
    }
  }

  // Paso 3: Resetear contraseña
  async resetPassword(data: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    console.log('🔐 === RESETEANDO CONTRASEÑA ===');
    console.log('📧 Email:', data.email);
    console.log('🔢 Código:', data.code);

    try {
      const response = await this.request<ResetPasswordResponse>('/recovery/reset-password', {
        method: 'POST',
        body: JSON.stringify(data)
      });

      console.log('✅ Contraseña reseteada:', response);
      return response;

    } catch (error) {
      console.error('❌ Error reseteando contraseña:', error);
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Error al resetear la contraseña'
      );
    }
  }

  // Inicializar sistema de recuperación (solo para desarrollo)
  async initializeRecoverySystem(): Promise<{ success: boolean; message: string }> {
    console.log('🚀 === INICIALIZANDO SISTEMA DE RECUPERACIÓN ===');

    try {
      const response = await this.request<{ success: boolean; message: string }>('/recovery/initialize', {
        method: 'POST'
      });

      console.log('✅ Sistema inicializado:', response);
      return response;

    } catch (error) {
      console.error('❌ Error inicializando sistema:', error);
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Error al inicializar sistema de recuperación'
      );
    }
  }

  // === MÉTODOS DE VALIDACIÓN DE CAMPOS ÚNICOS ===

  // Verificar disponibilidad de email
  async checkEmailAvailability(email: string): Promise<{ available: boolean; message: string }> {
    console.log('🔍 === VERIFICANDO DISPONIBILIDAD DE EMAIL ===');
    console.log('📧 Email:', email);

    try {
      const response = await this.request<{ available: boolean; message: string }>(`/validation/email/${email}`);
      console.log('✅ Verificación de email:', response);
      return response;
    } catch (error) {
      console.error('❌ Error verificando email:', error);
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Error al verificar email'
      );
    }
  }

  // Verificar disponibilidad de username
  async checkUsernameAvailability(username: string): Promise<{ available: boolean; message: string }> {
    console.log('🔍 === VERIFICANDO DISPONIBILIDAD DE USERNAME ===');
    console.log('👤 Username:', username);

    try {
      const response = await this.request<{ available: boolean; message: string }>(`/validation/username/${username}`);
      console.log('✅ Verificación de username:', response);
      return response;
    } catch (error) {
      console.error('❌ Error verificando username:', error);
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Error al verificar username'
      );
    }
  }

  // Verificar disponibilidad de cédula
  async checkCedulaAvailability(cedula: number): Promise<{ available: boolean; message: string }> {
    console.log('🔍 === VERIFICANDO DISPONIBILIDAD DE CÉDULA ===');
    console.log('🆔 Cédula:', cedula);

    try {
      const response = await this.request<{ available: boolean; message: string }>(`/validation/cedula/${cedula}`);
      console.log('✅ Verificación de cédula:', response);
      return response;
    } catch (error) {
      console.error('❌ Error verificando cédula:', error);
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Error al verificar cédula'
      );
    }
  }

  // Validar múltiples campos a la vez
  async validateUniqueFields(email: string, username: string, cedula: number): Promise<{
    isValid: boolean;
    errors: Array<{ field: string; message: string; table: string }>;
  }> {
    console.log('🛡️ === VALIDANDO CAMPOS MÚLTIPLES ===');

    try {
      const response = await this.request<{
        isValid: boolean;
        errors: Array<{ field: string; message: string; table: string }>;
      }>('/validation/validate-fields', {
        method: 'POST',
        body: JSON.stringify({ email, username, cedula })
      });

      console.log('✅ Validación múltiple:', response);
      return response;
    } catch (error) {
      console.error('❌ Error en validación múltiple:', error);
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Error al validar campos'
      );
    }
  }

  // Método de debugging para verificar usuarios ROOT
  async debugRootUsers(): Promise<any> {
    console.log('🔍 === DEBUG: Verificando usuarios ROOT ===');
    try {
      const response = await this.request('/auth/debug-root-users');
      console.log('✅ Respuesta del servidor:', response);
      return response;
    } catch (error) {
      console.error('❌ Error obteniendo usuarios ROOT:', error);
      throw error;
    }
  }

  // Método para verificar y corregir contraseña ROOT
  async debugVerifyRootPassword(usuario: string, contrasena: string): Promise<any> {
    console.log('🔐 === DEBUG: Verificando contraseña ROOT ===');
    try {
      const response = await this.request('/auth/debug-verify-root-password', {
        method: 'POST',
        body: JSON.stringify({ usuario, contrasena })
      });
      console.log('✅ Respuesta de verificación:', response);
      return response;
    } catch (error) {
      console.error('❌ Error verificando contraseña ROOT:', error);
      throw error;
    }
  }

  // Actualizar cliente
  async updateCliente(id: number, clienteData: Partial<Client>): Promise<Client> {
    console.log('📝 === API: Actualizando cliente ===');
    console.log('📊 Datos recibidos:', clienteData);
    
    try {
      // Campos que son integers en la BD y NO deben enviarse si están undefined
      const integerFields = ['cedula', 'idcliente'];
      
      // Campos que no se deben editar (son de solo lectura o se manejan por separado)
      const readOnlyFields = ['idcliente', 'activo', 'fechaCreacion'];
      
      // Crear FormData para enviar datos incluyendo imagen
      const formData = new FormData();
      
      // Agregar todos los campos al FormData
      Object.entries(clienteData).forEach(([key, value]) => {
        console.log(`🔍 Procesando campo ${key}:`, value, typeof value);
        
        // Omitir campos de solo lectura
        if (readOnlyFields.includes(key)) {
          console.log(`🚫 Campo ${key} omitido (solo lectura)`);
          return;
        }
        
        if (value !== undefined && value !== null && value !== '') {
          // Si es imagen en base64, convertir a Blob
          if (key === 'imagen' && typeof value === 'string' && value.startsWith('data:')) {
            const base64Data = value.split(',')[1];
            const mimeType = value.split(',')[0].split(':')[1].split(';')[0];
            const bytes = atob(base64Data);
            const array = new Uint8Array(bytes.length);
            for (let i = 0; i < bytes.length; i++) {
              array[i] = bytes.charCodeAt(i);
            }
            const blob = new Blob([array], { type: mimeType });
            formData.append(key, blob, 'image.jpg');
            console.log(`✅ Imagen agregada como blob para campo ${key}`);
          } else if (key !== 'imagen') {
            // Validar campos de nombres y apellidos
            if ((key === 'nombre' || key === 'apellido') && typeof value === 'string') {
              const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
              if (!namePattern.test(value)) {
                throw new Error(`${key === 'nombre' ? 'El nombre' : 'El apellido'} solo puede contener letras y espacios`);
              }
            }
            
            // Para campos integer, validar que sean números válidos
            if (integerFields.includes(key)) {
              const numValue = Number(value);
              if (isNaN(numValue) || !isFinite(numValue)) {
                console.log(`⚠️ Campo integer ${key} omitido (valor inválido):`, value);
                return;
              }
              formData.append(key, String(numValue));
              console.log(`✅ Campo integer ${key} agregado:`, numValue);
            } else {
              // Para otros campos, convertir a string solo si no es undefined/null/empty
              const stringValue = String(value).trim();
              if (stringValue !== 'undefined' && stringValue !== 'null' && stringValue !== '') {
                formData.append(key, stringValue);
                console.log(`✅ Campo ${key} agregado:`, stringValue);
              }
            }
          }
        } else {
          console.log(`⚠️ Campo ${key} omitido (undefined/null/empty):`, value);
        }
      });

      // Debug: Ver qué contiene el FormData
      console.log('📦 === FormData contents ===');
      for (const [key, value] of formData.entries()) {
        console.log(`📦 ${key}:`, value, typeof value);
      }
      console.log('📦 === End FormData contents ===');

      const url = `${API_BASE_URL}/clientes/${id}`;
      const token = localStorage.getItem('vuelavuela_token');
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
          // No establecer Content-Type para FormData, fetch lo hace automáticamente
        },
        body: formData
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
          console.log('❌ Error response data:', errorData);
        } catch (parseError) {
          throw new Error(`Error de conexión: HTTP ${response.status}`);
        }
        throw new Error(errorData.error || errorData.message || `Error del servidor: HTTP ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Cliente actualizado:', result);
      return result as Client;
    } catch (error) {
      console.error('❌ Error actualizando cliente:', error);
      throw error;
    }
  }

  // Actualizar admin
  async updateAdmin(id: number, adminData: Partial<Admin>): Promise<Admin> {
    console.log('📝 === API: Actualizando admin ===');
    console.log('📊 Datos recibidos:', adminData);
    
    try {
      // Crear FormData para enviar datos incluyendo imagen
      const formData = new FormData();
      
      // Agregar todos los campos al FormData
      Object.entries(adminData).forEach(([key, value]) => {
        console.log(`🔍 Procesando campo ${key}:`, value, typeof value);
        
        if (value !== undefined && value !== null && value !== '') {
          // Si es imagen en base64, convertir a Blob
          if (key === 'imagen' && typeof value === 'string' && value.startsWith('data:')) {
            const base64Data = value.split(',')[1];
            const mimeType = value.split(',')[0].split(':')[1].split(';')[0];
            const bytes = atob(base64Data);
            const array = new Uint8Array(bytes.length);
            for (let i = 0; i < bytes.length; i++) {
              array[i] = bytes.charCodeAt(i);
            }
            const blob = new Blob([array], { type: mimeType });
            formData.append(key, blob, 'image.jpg');
            console.log(`✅ Imagen agregada como blob para campo ${key}`);
          } else if (key !== 'imagen') {
            // Validar campos de nombres y apellidos
            if ((key === 'nombre' || key === 'apellido') && typeof value === 'string') {
              const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
              if (!namePattern.test(value)) {
                throw new Error(`${key === 'nombre' ? 'El nombre' : 'El apellido'} solo puede contener letras y espacios`);
              }
            }
            
            // Para otros campos, convertir a string solo si no es undefined/null/empty
            const stringValue = String(value).trim();
            if (stringValue !== 'undefined' && stringValue !== 'null' && stringValue !== '') {
              formData.append(key, stringValue);
              console.log(`✅ Campo ${key} agregado:`, stringValue);
            }
          }
        } else {
          console.log(`⚠️ Campo ${key} omitido (undefined/null/empty):`, value);
        }
      });

      const url = `${API_BASE_URL}/admins/${id}`;
      const token = localStorage.getItem('vuelavuela_token');
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
          // No establecer Content-Type para FormData, fetch lo hace automáticamente
        },
        body: formData
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
          console.log('❌ Error response data:', errorData);
        } catch (parseError) {
          throw new Error(`Error de conexión: HTTP ${response.status}`);
        }
        throw new Error(errorData.error || errorData.message || `Error del servidor: HTTP ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Admin actualizado:', result);
      return result as Admin;
    } catch (error) {
      console.error('❌ Error actualizando admin:', error);
      throw error;
    }
  }

  // Cambiar contraseña de cliente
  async changeClientePassword(id: number, newPassword: string): Promise<void> {
    console.log('🔐 === API: Cambiando contraseña de cliente ===');
    console.log('🔍 ID recibido:', id, typeof id);
    console.log('🔍 Nueva contraseña recibida:', newPassword ? '[CONTRASEÑA PROPORCIONADA]' : '[CONTRASEÑA VACÍA]');
    
    // Validar que el ID sea un número válido
    if (!id || isNaN(id) || !isFinite(id)) {
      throw new Error(`ID de cliente inválido: ${id}`);
    }
    
    if (!newPassword || newPassword.trim() === '') {
      throw new Error('Nueva contraseña es requerida');
    }
    
    try {
      const url = `/clientes/${id}/change-password`;
      console.log('🔍 URL construida:', url);
      
      await this.request(url, {
        method: 'PUT',
        body: JSON.stringify({ contrasena: newPassword })
      });
      console.log('✅ Contraseña de cliente cambiada');
    } catch (error) {
      console.error('❌ Error cambiando contraseña de cliente:', error);
      throw error;
    }
  }

  // Cambiar contraseña de admin
  async changeAdminPassword(id: number, newPassword: string): Promise<void> {
    console.log('🔐 === API: Cambiando contraseña de admin ===');
    console.log('🔍 ID recibido:', id, typeof id);
    console.log('🔍 Nueva contraseña recibida:', newPassword ? '[CONTRASEÑA PROPORCIONADA]' : '[CONTRASEÑA VACÍA]');
    
    // Validar que el ID sea un número válido
    if (!id || isNaN(id) || !isFinite(id)) {
      throw new Error(`ID de admin inválido: ${id}`);
    }
    
    if (!newPassword || newPassword.trim() === '') {
      throw new Error('Nueva contraseña es requerida');
    }
    
    try {
      const url = `/admins/${id}/change-password`;
      console.log('🔍 URL construida:', url);
      
      await this.request(url, {
        method: 'PUT',
        body: JSON.stringify({ contrasena: newPassword })
      });
      console.log('✅ Contraseña de admin cambiada');
    } catch (error) {
      console.error('❌ Error cambiando contraseña de admin:', error);
      throw error;
    }
  }

  // Completar perfil de administrador (primera vez)
  async completeAdminProfile(id: number, profileData: {
    cedula: number;
    nombre: string;
    apellido: string;
    fechaNacimiento: string;
    genero: string;
    direccionFacturacion: string;
    pais: string;
    estado?: string;
    ciudad?: string;
  }, imageFile?: File): Promise<Admin> {
    console.log('🚀 === API: Completando perfil de administrador ===');
    console.log('📦 Datos del perfil recibidos:', profileData);
    console.log('🖼️ Archivo de imagen:', imageFile ? `${imageFile.name} (${imageFile.size} bytes)` : 'No hay imagen');
    
    const formData = new FormData();

    // Agregar datos del perfil
    Object.entries(profileData).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        console.log(`✅ Agregando ${key}: "${value}" (tipo: ${typeof value})`);
        formData.append(key, value.toString());
      }
    });

    // Agregar imagen si existe
    if (imageFile) {
      formData.append('imagen', imageFile);
      console.log('🖼️ Imagen agregada al FormData');
    }

    const url = `${API_BASE_URL}/admins/${id}/complete-profile`;
    console.log('🌐 URL de destino:', url);

    try {
      console.log('📡 Enviando petición PUT para completar perfil...');
      
      // Obtener token del localStorage para autenticación
      const token = localStorage.getItem('vuelavuela_token');
      console.log('🔑 Token encontrado:', token ? 'Sí' : 'No');
      
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(url, {
        method: 'PUT',
        headers,
        body: formData,
      });

      console.log('📡 Respuesta recibida:');
      console.log('  - Status:', response.status);
      console.log('  - StatusText:', response.statusText);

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

      return successData.admin;
      
    } catch (error) {
      console.error('💥 Error en completeAdminProfile:', error);
      throw error;
    }
  }

  // Obtener datos completos del cliente por ID
  async getClienteById(id: number): Promise<Client> {
    console.log('📋 === API: Obteniendo datos completos del cliente ===');
    console.log('🔍 ID del cliente:', id);
    
    try {
      const response = await this.request<Client>(`/clientes/${id}`, {
        method: 'GET'
      });

      console.log('✅ Datos del cliente obtenidos:', response);
      return response;
      
    } catch (error) {
      console.error('❌ Error obteniendo datos del cliente:', error);
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Error al obtener datos del cliente'
      );
    }
  }

  // ==================== VUELOS ====================
  
  async searchFlights(searchParams: {
    origin?: string;
    destination?: string;
    departureDate?: string;
    returnDate?: string;
    passengers: string;
    isOneWay: boolean;
  }): Promise<FlightSearchResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      // Solo agregar parámetros que tienen valores
      if (searchParams.origin && searchParams.origin.trim()) {
        queryParams.set('origin', searchParams.origin.trim());
      }
      
      if (searchParams.destination && searchParams.destination.trim()) {
        queryParams.set('destination', searchParams.destination.trim());
      }
      
      if (searchParams.departureDate) {
        queryParams.set('departureDate', searchParams.departureDate);
      }
      
      queryParams.set('passengers', searchParams.passengers);
      queryParams.set('isOneWay', searchParams.isOneWay.toString());

      // Solo agregar returnDate si no es vuelo único y returnDate existe
      if (!searchParams.isOneWay && searchParams.returnDate) {
        queryParams.set('returnDate', searchParams.returnDate);
      }

      console.log('🔍 Búsqueda flexible - Parámetros enviados:', queryParams.toString());

      const response = await fetch(`${API_BASE_URL}/vuelos/search?${queryParams.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const responseText = await response.text();
      console.log('🔍 Búsqueda de vuelos - Respuesta del servidor:', responseText);

      if (!response.ok) {
        throw createEnhancedError(responseText, response.status);
      }

      const data = JSON.parse(responseText);
      console.log('✅ Vuelos encontrados:', data);
      return data;
    } catch (error) {
      console.error('❌ Error buscando vuelos:', error);
      throw error;
    }
  }

  async getAllFlights(): Promise<Flight[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/vuelos`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const responseText = await response.text();
      console.log('📋 Obtener todos los vuelos - Respuesta del servidor:', responseText);

      if (!response.ok) {
        throw createEnhancedError(responseText, response.status);
      }

      const data = JSON.parse(responseText);
      console.log('✅ Vuelos obtenidos:', data);
      return data;
    } catch (error) {
      console.error('❌ Error obteniendo vuelos:', error);
      throw error;
    }
  }

  async getFlightById(id: string): Promise<Flight> {
    try {
      const response = await fetch(`${API_BASE_URL}/vuelos/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const responseText = await response.text();
      console.log('🔍 Obtener vuelo por ID - Respuesta del servidor:', responseText);

      if (!response.ok) {
        throw createEnhancedError(responseText, response.status);
      }

      const data = JSON.parse(responseText);
      console.log('✅ Vuelo obtenido:', data);
      return data;
    } catch (error) {
      console.error('❌ Error obteniendo vuelo:', error);
      throw error;
    }
  }

}

// Función helper para crear errores que preserven la respuesta del backend
const createEnhancedError = (responseText: string, status: number): Error => {
  let errorData: any;
  try {
    errorData = JSON.parse(responseText);
    console.log('❌ Error parseado como JSON:', errorData);
  } catch (parseError) {
    console.log('❌ No se pudo parsear como JSON, usando texto plano');
    errorData = { message: responseText || `HTTP ${status}` };
  }
  
  // Asegurar que errorData siempre tenga una estructura válida
  if (!errorData || typeof errorData !== 'object') {
    errorData = { message: responseText || `Error ${status}` };
  }
  
  // Crear error personalizado que preserve la estructura del backend
  const customError = new Error(errorData.message || errorData.error || `Error ${status}`);
  // Añadir la respuesta completa del API al error
  (customError as any).apiResponse = errorData;
  (customError as any).statusCode = status;
  
  console.log('🚨 Error personalizado creado con apiResponse:', (customError as any).apiResponse);
  return customError;
};

export const apiService = new ApiService();
export default apiService;
