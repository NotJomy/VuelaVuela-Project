"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../src/contexts/AuthContext";
import { Country, State, City } from "country-state-city";
import {
  Icon
} from "../../../src/components";

export default function ProfileSetupPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAuth();
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState({
    cedula: '',
    nombre: '',
    apellido: '',
    fechaNacimiento: '',
    genero: '',
    direccionFacturacion: '',
    pais: 'Colombia',
    estado: '',
    ciudad: '',
    nuevaContrasena: '',
    confirmarContrasena: '',
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  
  // Estados para country-state-city
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    const checkProfileCompletion = async () => {
      if (!isAuthenticated || !user || user.rol !== 'admin') {
        router.push("/password/login");
        return;
      }

      // Verificar que el admin ID esté disponible
      let adminId = user.idadmin || user.id;
      
      // Intentar obtenerlo del token JWT como fallback
      if (adminId === null || adminId === undefined) {
        console.log("🔍 Intentando recuperar adminId del token JWT...");
        const token = localStorage.getItem('vuelavuela_token') || localStorage.getItem('token');
        if (token && token.includes('.')) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            console.log("🔍 Payload del token JWT:", payload);
            adminId = payload.id;
            console.log("🔍 adminId extraído del token:", adminId);
          } catch (error) {
            console.error("❌ Error decodificando token:", error);
          }
        }
      }
      
      if (adminId === null || adminId === undefined) {
        console.error("❌ ID de administrador no disponible en el contexto de usuario");
        console.error("❌ Datos del usuario:", user);
        setErrorMessage('Error: ID de administrador no disponible. Verifique que el backend esté ejecutándose y vuelva a iniciar sesión.');
        setShowError(true);
        setPageLoading(false);
        return;
      }

      try {
        // Verificar primero si el backend está disponible
        const healthCheck = await fetch('http://localhost:4000/api', {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
        
        if (!healthCheck.ok) {
          setBackendStatus('offline');
          throw new Error('Backend no está disponible');
        }
        
        setBackendStatus('online');

        console.log('🔍 Verificando completitud del perfil para admin ID:', adminId);
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/admins/${adminId}/complete-profile`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('vuelavuela_token')}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (!data.requiere_completar_perfil) {
            // Si ya tiene el perfil completo, redirigir al perfil normal
            router.push("/profile");
            return;
          }
        }

        setPageLoading(false);
      } catch (error) {
        console.error('Error verificando estado del perfil:', error);
        setBackendStatus('offline');
        if (error instanceof Error && error.message.includes('Backend no está disponible')) {
          setErrorMessage('🚫 No se puede conectar con el servidor backend. Asegúrese de que esté ejecutándose en http://localhost:4000');
        } else {
          setErrorMessage('Error verificando el estado del perfil');
        }
        setShowError(true);
        setPageLoading(false);
      }
    };

    checkProfileCompletion();
  }, [user, isAuthenticated, router]);

  // Asegurar que estamos en el cliente para evitar problemas de hidratación
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Cargar países al inicializar el componente
  useEffect(() => {
    if (isClient) {
      const allCountries = Country.getAllCountries();
      setCountries(allCountries);
      
      // Buscar Colombia como país por defecto
      const colombia = allCountries.find(country => country.name === 'Colombia');
      if (colombia && !selectedCountry) {
        setSelectedCountry(colombia);
        setFormData(prev => ({ ...prev, pais: colombia.name }));
      }
    }
  }, [isClient, selectedCountry]);

  // Actualizar estados cuando cambia el país
  useEffect(() => {
    if (selectedCountry) {
      const countryStates = State.getStatesOfCountry(selectedCountry.isoCode);
      setStates(countryStates);
      setCities([]); // Limpiar ciudades cuando cambia el país
      setSelectedState(null);
      
      // Si no hay estados disponibles, limpiar campos
      if (countryStates.length === 0) {
        setFormData(prev => ({ ...prev, estado: '', ciudad: '' }));
      } else {
        setFormData(prev => ({ ...prev, estado: '', ciudad: '' }));
      }
    } else {
      setStates([]);
      setCities([]);
      setSelectedState(null);
      setFormData(prev => ({ ...prev, estado: '', ciudad: '' }));
    }
  }, [selectedCountry]);

  // Actualizar ciudades cuando cambia el estado
  useEffect(() => {
    if (selectedState && selectedCountry) {
      const stateCities = City.getCitiesOfState(selectedCountry.isoCode, selectedState.isoCode);
      setCities(stateCities);
      
      // Si no hay ciudades disponibles, limpiar campo
      if (stateCities.length === 0) {
        setFormData(prev => ({ ...prev, ciudad: '' }));
      } else {
        setFormData(prev => ({ ...prev, ciudad: '' }));
      }
    } else if (selectedCountry && states.length === 0) {
      // Si el país no tiene estados, cargar ciudades directamente
      const countryCities = City.getCitiesOfCountry(selectedCountry.isoCode) || [];
      setCities(countryCities);
      
      if (countryCities.length === 0) {
        setFormData(prev => ({ ...prev, ciudad: '' }));
      } else {
        setFormData(prev => ({ ...prev, ciudad: '' }));
      }
    }
  }, [selectedState, selectedCountry, states]);

  // Auto-hide notifications
  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => setShowSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  useEffect(() => {
    if (showError) {
      const timer = setTimeout(() => setShowError(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [showError]);

  const handleInputChange = (field: string, value: string) => {
    // Limpiar error de validación previo
    setValidationErrors(prev => ({
      ...prev,
      [field]: ''
    }));

    // Validaciones específicas
    if ((field === 'nombre' || field === 'apellido') && value) {
      const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
      if (!namePattern.test(value)) {
        setValidationErrors(prev => ({
          ...prev,
          [field]: `El ${field} solo puede contener letras y espacios`
        }));
        return;
      }
    }

    if (field === 'cedula' && value) {
      const cedulaPattern = /^\d+$/;
      if (!cedulaPattern.test(value)) {
        setValidationErrors(prev => ({
          ...prev,
          cedula: 'La cédula solo puede contener números'
        }));
        return;
      }
    }

    if (field === 'confirmarContrasena' || field === 'nuevaContrasena') {
      if (field === 'confirmarContrasena' && formData.nuevaContrasena && value !== formData.nuevaContrasena) {
        setValidationErrors(prev => ({
          ...prev,
          confirmarContrasena: 'Las contraseñas no coinciden'
        }));
      } else if (field === 'nuevaContrasena' && formData.confirmarContrasena && value !== formData.confirmarContrasena) {
        setValidationErrors(prev => ({
          ...prev,
          confirmarContrasena: 'Las contraseñas no coinciden'
        }));
      }
    }

    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage('La imagen no puede superar los 5MB');
        setShowError(true);
        return;
      }
      
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.cedula.trim()) errors.cedula = 'Cédula es requerida';
    if (!formData.nombre.trim()) errors.nombre = 'Nombre es requerido';
    if (!formData.apellido.trim()) errors.apellido = 'Apellido es requerido';
    if (!formData.fechaNacimiento) errors.fechaNacimiento = 'Fecha de nacimiento es requerida';
    if (!formData.genero) errors.genero = 'Género es requerido';
    if (!formData.direccionFacturacion.trim()) errors.direccionFacturacion = 'Dirección es requerida';
    if (!formData.pais.trim()) errors.pais = 'País es requerido';
    
    // Validar estado solo si el país tiene estados disponibles
    if (states.length > 0 && !formData.estado.trim()) {
      errors.estado = 'Estado/Provincia es requerido';
    }
    
    // Validar ciudad solo si hay ciudades disponibles
    if (cities.length > 0 && !formData.ciudad.trim()) {
      errors.ciudad = 'Ciudad es requerida';
    }
    
    if (formData.nuevaContrasena && formData.nuevaContrasena.length < 6) {
      errors.nuevaContrasena = 'La contraseña debe tener al menos 6 caracteres';
    }
    if (formData.nuevaContrasena !== formData.confirmarContrasena) {
      errors.confirmarContrasena = 'Las contraseñas no coinciden';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    console.log("🎯 Iniciando proceso de completar perfil");
    
    // Obtener adminId directamente del usuario autenticado
    const adminId = user?.idadmin || user?.id;
    
    console.log("✅ AdminId:", adminId, "para usuario:", user?.usuario);

    setSaving(true);

    try {
      // Primero verificar si el backend está disponible
      console.log('🔍 Verificando conectividad con el backend...');
      try {
        const healthCheck = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          }
        });
        
        console.log('✅ Health check response:', {
          status: healthCheck.status,
          statusText: healthCheck.statusText,
          headers: Object.fromEntries(healthCheck.headers.entries())
        });
        
        if (!healthCheck.ok) {
          throw new Error('Backend no disponible');
        }
      } catch (connectivityError) {
        console.error('❌ Error de conectividad:', connectivityError);
        throw new Error('No se puede conectar con el servidor backend. Asegúrese de que esté ejecutándose en http://localhost:4000');
      }

      const formDataToSend = new FormData();
      
      // Agregar datos del formulario
      Object.entries(formData).forEach(([key, value]) => {
        if (value && key !== 'confirmarContrasena') {
          formDataToSend.append(key, value);
        }
      });

      // Agregar imagen si existe
      if (imageFile) {
        formDataToSend.append('imagen', imageFile);
      }

      // Obtener token de autorización
      const token = localStorage.getItem('vuelavuela_token') || localStorage.getItem('token');
      if (!token) {
        throw new Error('Token de acceso no encontrado. Por favor, inicie sesión nuevamente.');
      }

      console.log('📡 URL completa:', `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/admins/${adminId}/complete-profile`);
      console.log('📡 AdminId que se envía:', adminId, 'tipo:', typeof adminId);
      console.log('📡 Token disponible:', token ? 'Sí' : 'No');
      console.log('📡 FormData keys:', Array.from(formDataToSend.keys()));
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/admins/${adminId}/complete-profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataToSend
      });

      console.log('📡 Respuesta del servidor - status:', response.status);
      console.log('📡 Respuesta del servidor - statusText:', response.statusText);

      if (response.ok) {
        console.log('✅ Perfil completado exitosamente');
        setShowSuccess(true);
        setTimeout(() => {
          router.push("/profile");
        }, 2000);
      } else {
        // Obtener texto de respuesta primero
        const responseText = await response.text();
        console.error('❌ Respuesta raw del backend:', responseText);
        
        let errorData;
        try {
          errorData = JSON.parse(responseText);
          console.error('❌ Error del backend (JSON):', errorData);
        } catch (parseError) {
          console.error('❌ Error parseando respuesta del backend:', parseError);
          console.error('❌ Respuesta no es JSON válido:', responseText);
          errorData = { error: `Error ${response.status}: ${response.statusText}` };
        }
        
        const errorMessage = errorData?.error || 
                           errorData?.message || 
                           errorData?.details || 
                           `Error ${response.status}: ${response.statusText || 'Error del servidor'}`;
        
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('❌ Error completo:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Error completando el perfil');
      setShowError(true);
    } finally {
      setSaving(false);
    }
  };

  if (loading || pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-500 via-blue-600 to-blue-800">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-blue-800 relative overflow-hidden">
      {/* Floating elements background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-32 h-32 bg-white rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-white rounded-full animate-bounce delay-300"></div>
        <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-white rounded-full animate-pulse delay-700"></div>
        <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-white rounded-full animate-bounce delay-1000"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
        <div className="bg-white/95 backdrop-blur-lg rounded-3xl border border-white/20 shadow-2xl p-8 relative overflow-visible">
          {/* Title */}
          <h1 className="text-4xl font-bold text-slate-800 text-center mb-8">
            Completar Perfil de Administrador
          </h1>

          {/* Backend offline alert */}
          {backendStatus === 'offline' && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
              <div className="flex items-center text-red-800">
                <span className="text-lg mr-2">🚫</span>
                Backend no disponible. Asegúrese de que el servidor esté ejecutándose en http://localhost:4000
              </div>
              <button 
                onClick={() => window.location.reload()}
                className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-800 text-sm rounded-lg transition-colors"
              >
                Reintentar
              </button>
            </div>
          )}

          {/* Form */}
          <form className="space-y-6">
            {/* Avatar Upload */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div 
                  className="w-32 h-32 bg-sky-500 rounded-full border-4 border-white shadow-xl cursor-pointer flex items-center justify-center text-white text-2xl hover:bg-sky-600 transition-colors"
                  onClick={() => document.getElementById("avatar-upload")?.click()}
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <Icon name="Camera" />
                  )}
                </div>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>
            </div>

            {/* Personal Information Section */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center">
                <span className="mr-2">📋</span>
                Información Personal
              </h2>

              {/* Cedula and Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">Cédula</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icon name="Badge" />
                    </div>
                    <input
                      type="text"
                      value={formData.cedula}
                      onChange={(e) => handleInputChange('cedula', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all ${
                        validationErrors.cedula
                          ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                          : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                      } shadow-sm focus:ring-0 focus:outline-none`}
                      placeholder="Ingrese su cédula"
                    />
                  </div>
                  {validationErrors.cedula && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.cedula}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">Nombre</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icon name="User" />
                    </div>
                    <input
                      type="text"
                      value={formData.nombre}
                      onChange={(e) => handleInputChange('nombre', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all ${
                        validationErrors.nombre
                          ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                          : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                      } shadow-sm focus:ring-0 focus:outline-none`}
                      placeholder="Ingrese su nombre"
                    />
                  </div>
                  {validationErrors.nombre && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.nombre}</p>
                  )}
                </div>
              </div>

              {/* Lastname and Birth Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">Apellido</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icon name="User" />
                    </div>
                    <input
                      type="text"
                      value={formData.apellido}
                      onChange={(e) => handleInputChange('apellido', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all ${
                        validationErrors.apellido
                          ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                          : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                      } shadow-sm focus:ring-0 focus:outline-none`}
                      placeholder="Ingrese su apellido"
                    />
                  </div>
                  {validationErrors.apellido && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.apellido}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">Fecha de Nacimiento</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icon name="Calendar" />
                    </div>
                    <input
                      type="date"
                      value={formData.fechaNacimiento}
                      onChange={(e) => handleInputChange('fechaNacimiento', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all ${
                        validationErrors.fechaNacimiento
                          ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                          : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                      } shadow-sm focus:ring-0 focus:outline-none`}
                    />
                  </div>
                  {validationErrors.fechaNacimiento && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.fechaNacimiento}</p>
                  )}
                </div>
              </div>

              {/* Gender */}
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">Género</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Icon name="Users" />
                  </div>
                  <select
                    value={formData.genero}
                    onChange={(e) => handleInputChange('genero', e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all ${
                      validationErrors.genero
                        ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                        : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                    } shadow-sm focus:ring-0 focus:outline-none`}
                  >
                    <option value="">Seleccione un género</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                {validationErrors.genero && (
                  <p className="text-sm text-red-600 mt-1">{validationErrors.genero}</p>
                )}
              </div>
            </div>

            {/* Location Information Section */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center mt-8">
                <span className="mr-2">📍</span>
                Información de Ubicación
              </h2>

              {/* Address */}
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">Dirección de Facturación</label>
                <div className="relative">
                  <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                    <Icon name="Place" />
                  </div>
                  <textarea
                    value={formData.direccionFacturacion}
                    onChange={(e) => handleInputChange('direccionFacturacion', e.target.value)}
                    rows={3}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all resize-none ${
                      validationErrors.direccionFacturacion
                        ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                        : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                    } shadow-sm focus:ring-0 focus:outline-none`}
                    placeholder="Ingrese su dirección de facturación"
                  />
                </div>
                {validationErrors.direccionFacturacion && (
                  <p className="text-sm text-red-600 mt-1">{validationErrors.direccionFacturacion}</p>
                )}
              </div>

              {/* Country and State */}
              {isClient && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Country */}
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700">País</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Icon name="Public" />
                      </div>
                      <select
                        value={selectedCountry?.isoCode || ''}
                        onChange={(e) => {
                          const country = countries.find(c => c.isoCode === e.target.value);
                          setSelectedCountry(country);
                          handleInputChange('pais', country?.name || '');
                        }}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all ${
                          validationErrors.pais
                            ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                            : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                        } shadow-sm focus:ring-0 focus:outline-none`}
                      >
                        <option value="">Seleccione un país</option>
                        {countries.map((country, index) => (
                          <option key={`${country.isoCode}-${index}`} value={country.isoCode}>
                            {country.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {validationErrors.pais && (
                      <p className="text-sm text-red-600 mt-1">{validationErrors.pais}</p>
                    )}
                  </div>

                  {/* State */}
                  {states.length > 0 && (
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-slate-700">Estado/Provincia</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Icon name="LocationOn" />
                        </div>
                        <select
                          value={selectedState?.isoCode || ''}
                          onChange={(e) => {
                            const state = states.find(s => s.isoCode === e.target.value);
                            setSelectedState(state);
                            handleInputChange('estado', state?.name || '');
                          }}
                          className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all ${
                            validationErrors.estado
                              ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                              : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                          } shadow-sm focus:ring-0 focus:outline-none`}
                        >
                          <option value="">Seleccione un estado</option>
                          {states.map((state, index) => (
                            <option key={`${state.isoCode}-${index}`} value={state.isoCode}>
                              {state.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {validationErrors.estado && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.estado}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* City */}
              {isClient && cities.length > 0 && (
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">Ciudad</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icon name="Business" />
                    </div>
                    <select
                      value={formData.ciudad}
                      onChange={(e) => handleInputChange('ciudad', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all ${
                        validationErrors.ciudad
                          ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                          : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                      } shadow-sm focus:ring-0 focus:outline-none`}
                    >
                      <option value="">Seleccione una ciudad</option>
                      {cities.map((city, index) => (
                        <option key={`${selectedCountry?.isoCode || 'country'}-${selectedState?.isoCode || 'state'}-${city.name}-${index}`} value={city.name}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {validationErrors.ciudad && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.ciudad}</p>
                  )}
                </div>
              )}
            </div>

            {/* Password Section */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center mt-8">
                <span className="mr-2">🔐</span>
                Cambio de Contraseña (Opcional)
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">Nueva Contraseña</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icon name="Lock" />
                    </div>
                    <input
                      type="password"
                      value={formData.nuevaContrasena}
                      onChange={(e) => handleInputChange('nuevaContrasena', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all ${
                        validationErrors.nuevaContrasena
                          ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                          : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                      } shadow-sm focus:ring-0 focus:outline-none`}
                      placeholder="Dejar vacío para mantener la actual"
                    />
                  </div>
                  {validationErrors.nuevaContrasena && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.nuevaContrasena}</p>
                  )}
                  <p className="text-xs text-gray-500">Dejar vacío para mantener la contraseña actual</p>
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">Confirmar Nueva Contraseña</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icon name="Lock" />
                    </div>
                    <input
                      type="password"
                      value={formData.confirmarContrasena}
                      onChange={(e) => handleInputChange('confirmarContrasena', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all ${
                        validationErrors.confirmarContrasena
                          ? 'border-yellow-400 bg-yellow-50 shadow-lg shadow-yellow-200/50 animate-pulse'
                          : 'border-gray-200 bg-white hover:border-gray-300 focus:border-sky-500'
                      } shadow-sm focus:ring-0 focus:outline-none`}
                      placeholder="Confirme la nueva contraseña"
                    />
                  </div>
                  {validationErrors.confirmarContrasena && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.confirmarContrasena}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving || backendStatus === 'offline'}
                className="w-full flex items-center justify-center px-8 py-4 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold text-lg rounded-2xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 disabled:transform-none disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
                    Completando Perfil...
                  </>
                ) : (
                  <>
                    <Icon name="CheckCircle" />
                    <span className="ml-2">Completar Perfil</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Success/Error Notifications */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center">
          <Icon name="CheckCircle" />
          <span className="ml-2">¡Perfil completado exitosamente!</span>
          <button 
            onClick={() => setShowSuccess(false)}
            className="ml-4 text-white hover:text-gray-200"
          >
            ✕
          </button>
        </div>
      )}

      {showError && (
        <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center">
          <Icon name="Info" />
          <span className="ml-2">{errorMessage}</span>
          <button 
            onClick={() => setShowError(false)}
            className="ml-4 text-white hover:text-gray-200"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
