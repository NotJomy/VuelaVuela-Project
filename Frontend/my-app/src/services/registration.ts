import { CreateClientData, Client, RegistrationData, CreateAdminData, Admin } from './api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
    ? 'https://vuelavuela-project.onrender.com/api' 
    : 'http://localhost:4000/api');

// Función específica para registro que preserva la estructura de errores del backend
export async function registerClientWithErrorHandling(registrationData: RegistrationData, imageFile?: File): Promise<Client> {
  console.log('🚀 === INICIANDO REGISTRO DE CLIENTE CON MANEJO AVANZADO DE ERRORES ===');
  console.log('📦 Datos del registro:', registrationData);
  console.log('🖼️ Archivo de imagen:', imageFile ? `${imageFile.name} (${imageFile.size} bytes)` : 'No hay imagen');
  
  // Convertir RegistrationData a CreateClientData
  const clientData: CreateClientData = {
    cedula: Number(registrationData.cedula),
    usuario: registrationData.username,
    nombre: registrationData.firstName,
    apellido: registrationData.lastName,
    correo: registrationData.email,
    contrasena: registrationData.password,
    fechaNacimiento: registrationData.birthDate,
    genero: registrationData.gender,
    direccionFacturacion: registrationData.address,
    pais: registrationData.birthCountry,
    estado: registrationData.birthState || undefined,
    ciudad: registrationData.birthCity || undefined,
    imagen: registrationData.profileImage || null,
  };
  
  console.log('📦 Datos del cliente convertidos:', clientData);
  console.log('🖼️ Archivo de imagen:', imageFile ? `${imageFile.name} (${imageFile.size} bytes)` : 'No hay imagen');
  
  const formData = new FormData();

  // Agregar datos del cliente
  Object.entries(clientData).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      console.log(`✅ Agregando ${key}: "${value}" (tipo: ${typeof value})`);
      formData.append(key, value.toString());
    } else {
      console.warn(`⚠️ Campo ${key} es null/undefined:`, value);
    }
  });

  // Agregar imagen si existe
  if (imageFile) {
    formData.append('imagen', imageFile);
    console.log('🖼️ Imagen agregada al FormData');
  }

  // Mostrar contenido del FormData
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
    });

    console.log('📡 Respuesta recibida:');
    console.log('  - Status:', response.status);
    console.log('  - StatusText:', response.statusText);
    console.log('  - Headers:', Object.fromEntries(response.headers.entries()));

    // Leer el cuerpo de la respuesta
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
      
      // Crear error personalizado que preserve la estructura del backend
      const customError = new Error(errorData.message || errorData.error || `Error ${response.status}`);
      
      // CLAVE: Preservar la respuesta completa del API
      (customError as any).apiResponse = errorData;
      (customError as any).statusCode = response.status;
      
      console.log('🚨 Error personalizado creado:');
      console.log('  - mensaje:', customError.message);
      console.log('  - apiResponse:', (customError as any).apiResponse);
      console.log('  - details:', (customError as any).apiResponse?.details);
      
      throw customError;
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
    console.error('💥 Error en registro de cliente:', error);
    
    // Si ya es nuestro error personalizado, lo relanzamos tal como está
    if ((error as any).apiResponse) {
      console.log('🔄 Relanzando error personalizado con apiResponse preservado');
      throw error;
    }
    
    // Si es otro tipo de error, lo convertimos
    console.log('🔄 Convirtiendo error genérico');
    const genericError = new Error(error instanceof Error ? error.message : 'Error de conexión');
    (genericError as any).apiResponse = null;
    (genericError as any).statusCode = 0;
    throw genericError;
  }
}

// Función específica para registro de admin que preserva la estructura de errores del backend
export async function registerAdminWithErrorHandling(registrationData: RegistrationData, imageFile?: File): Promise<Admin> {
  console.log('🚀 === INICIANDO REGISTRO DE ADMIN CON MANEJO AVANZADO DE ERRORES ===');
  console.log('📦 Datos del registro:', registrationData);
  console.log('🖼️ Archivo de imagen:', imageFile ? `${imageFile.name} (${imageFile.size} bytes)` : 'No hay imagen');
  
  // Convertir RegistrationData a CreateAdminData
  const adminData: CreateAdminData = {
    cedula: Number(registrationData.cedula),
    usuario: registrationData.username,
    nombre: registrationData.firstName,
    apellido: registrationData.lastName,
    correo: registrationData.email,
    contrasena: registrationData.password,
    fechaNacimiento: registrationData.birthDate,
    genero: registrationData.gender,
    direccionFacturacion: registrationData.address,
    pais: registrationData.birthCountry,
    estado: registrationData.birthState || undefined,
    ciudad: registrationData.birthCity || undefined,
    imagen: registrationData.profileImage || null,
  };
  
  console.log('📦 Datos del admin convertidos:', adminData);
  
  const formData = new FormData();

  // Agregar datos del admin
  Object.entries(adminData).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      console.log(`✅ Agregando ${key}: "${value}" (tipo: ${typeof value})`);
      formData.append(key, value.toString());
    } else {
      console.warn(`⚠️ Campo ${key} es null/undefined:`, value);
    }
  });

  // Agregar imagen si existe
  if (imageFile) {
    formData.append('imagen', imageFile);
    console.log('🖼️ Imagen agregada al FormData');
  }

  // Mostrar contenido del FormData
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
    
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    console.log('📡 Respuesta recibida:');
    console.log('  - Status:', response.status);
    console.log('  - StatusText:', response.statusText);
    console.log('  - Headers:', Object.fromEntries(response.headers.entries()));

    // Leer el cuerpo de la respuesta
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
      
      // Crear error personalizado que preserve la estructura del backend
      const customError = new Error(errorData.message || errorData.error || `Error ${response.status}`);
      
      // CLAVE: Preservar la respuesta completa del API
      (customError as any).apiResponse = errorData;
      (customError as any).statusCode = response.status;
      
      console.log('🚨 Error personalizado creado:');
      console.log('  - mensaje:', customError.message);
      console.log('  - apiResponse:', (customError as any).apiResponse);
      console.log('  - details:', (customError as any).apiResponse?.details);
      
      throw customError;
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
    console.error('💥 Error en registro de admin:', error);
    
    // Si ya es nuestro error personalizado, lo relanzamos tal como está
    if ((error as any).apiResponse) {
      console.log('🔄 Relanzando error personalizado con apiResponse preservado');
      throw error;
    }
    
    // Si es otro tipo de error, lo convertimos
    console.log('🔄 Convirtiendo error genérico');
    const genericError = new Error(error instanceof Error ? error.message : 'Error de conexión');
    (genericError as any).apiResponse = null;
    (genericError as any).statusCode = 0;
    throw genericError;
  }
}
