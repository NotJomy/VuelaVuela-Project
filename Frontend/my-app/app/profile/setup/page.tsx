"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../src/contexts/AuthContext";
import { Country, State, City } from "country-state-city";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Avatar,
  Alert,
  Snackbar,
  InputAdornment,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  CircularProgress,
  Fade,
  Stack,
  Autocomplete,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Icon } from "../../../src/components";
import GradientBackground from "../../../src/components/GradientBackground";
import FloatingElements from "../../../src/components/FloatingElements";

// Styled components
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
  position: "relative",
  overflow: "visible",
}));

const HighlightedTextField = styled(TextField, {
  shouldForwardProp: (prop) => prop !== 'highlighted',
})<{ highlighted?: boolean }>(({ theme, highlighted }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: highlighted ? "rgba(255, 193, 7, 0.1)" : "white",
    borderRadius: "12px",
    boxShadow: highlighted 
      ? "0 4px 20px rgba(255, 193, 7, 0.3)" 
      : "0 2px 8px rgba(0, 0, 0, 0.1)",
    "& fieldset": {
      borderColor: highlighted ? "#ffc107" : "rgba(0, 0, 0, 0.23)",
      borderWidth: highlighted ? "2px" : "1px",
    },
    "&:hover fieldset": {
      borderColor: highlighted ? "#ffc107" : "rgba(0, 0, 0, 0.5)",
      borderWidth: highlighted ? "2px" : "1px",
    },
    "&.Mui-focused fieldset": {
      borderColor: highlighted ? "#ff9800" : "#058ED0",
      borderWidth: "2px",
    },
  },
  "& .MuiInputLabel-root": {
    color: highlighted ? "#f57f17" : "#374151",
    fontWeight: highlighted ? "600" : "500",
    "&.Mui-focused": {
      color: highlighted ? "#ff9800" : "#058ED0",
    },
  },
  ...(highlighted && {
    animation: "pulse 2s ease-in-out infinite",
    "@keyframes pulse": {
      "0%, 100%": {
        transform: "scale(1)",
      },
      "50%": {
        transform: "scale(1.02)",
      },
    },
  }),
}));

const StyledAutocomplete = styled(Autocomplete, {
  shouldForwardProp: (prop) => prop !== 'highlighted',
})<{ highlighted?: boolean }>(({ theme, highlighted }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: highlighted ? "rgba(255, 193, 7, 0.1)" : "white",
    borderRadius: "12px",
    boxShadow: highlighted 
      ? "0 4px 20px rgba(255, 193, 7, 0.3)" 
      : "0 2px 8px rgba(0, 0, 0, 0.1)",
    "& fieldset": {
      borderColor: highlighted ? "#ffc107" : "rgba(0, 0, 0, 0.23)",
      borderWidth: highlighted ? "2px" : "1px",
    },
    "&:hover fieldset": {
      borderColor: highlighted ? "#ffc107" : "rgba(0, 0, 0, 0.5)",
      borderWidth: highlighted ? "2px" : "1px",
    },
    "&.Mui-focused fieldset": {
      borderColor: highlighted ? "#ff9800" : "#058ED0",
      borderWidth: "2px",
    },
  },
  "& .MuiInputLabel-root": {
    color: highlighted ? "#f57f17" : "#374151",
    fontWeight: highlighted ? "600" : "500",
    "&.Mui-focused": {
      color: highlighted ? "#ff9800" : "#058ED0",
    },
  },
  ...(highlighted && {
    animation: "pulse 2s ease-in-out infinite",
    "@keyframes pulse": {
      "0%, 100%": {
        transform: "scale(1)",
      },
      "50%": {
        transform: "scale(1.02)",
      },
    },
  }),
}));

const StyledFormControl = styled(FormControl, {
  shouldForwardProp: (prop) => prop !== 'highlighted',
})<{ highlighted?: boolean }>(({ theme, highlighted }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: highlighted ? "rgba(255, 193, 7, 0.1)" : "white",
    borderRadius: "12px",
    boxShadow: highlighted 
      ? "0 4px 20px rgba(255, 193, 7, 0.3)" 
      : "0 2px 8px rgba(0, 0, 0, 0.1)",
    "& fieldset": {
      borderColor: highlighted ? "#ffc107" : "rgba(0, 0, 0, 0.23)",
      borderWidth: highlighted ? "2px" : "1px",
    },
    "&:hover fieldset": {
      borderColor: highlighted ? "#ffc107" : "rgba(0, 0, 0, 0.5)",
      borderWidth: highlighted ? "2px" : "1px",
    },
    "&.Mui-focused fieldset": {
      borderColor: highlighted ? "#ff9800" : "#058ED0",
      borderWidth: "2px",
    },
  },
  "& .MuiInputLabel-root": {
    color: highlighted ? "#f57f17" : "#374151",
    fontWeight: highlighted ? "600" : "500",
    "&.Mui-focused": {
      color: highlighted ? "#ff9800" : "#058ED0",
    },
  },
  ...(highlighted && {
    animation: "pulse 2s ease-in-out infinite",
    "@keyframes pulse": {
      "0%, 100%": {
        transform: "scale(1)",
      },
      "50%": {
        transform: "scale(1.02)",
      },
    },
  }),
}));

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
      
      // SOLUCIÓN TEMPORAL: Si no tenemos el adminId, intentar obtenerlo
      if (!adminId && user.usuario === 'Peppapig') {
        console.log("⚠️ ID no disponible para Peppapig, usando ID fijo 10");
        adminId = 10; // ID conocido de Peppapig según el usuario
      }
      
      // Intentar obtenerlo del token JWT como fallback
      if (!adminId) {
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
      
      if (!adminId) {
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
    
    console.log("🔍 DEBUG: Verificando datos del usuario completos:");
    console.log("👤 user object completo:", JSON.stringify(user, null, 2));
    console.log("🔑 user?.idadmin:", user?.idadmin);
    console.log("🆔 user?.id:", user?.id);
    console.log("👤 user?.usuario:", user?.usuario);
    console.log("🎭 user?.rol:", user?.rol);
    
    // Verificar que el admin ID esté disponible
    let adminId = user?.idadmin || user?.id;
    
    console.log("🎯 adminId calculado:", adminId);
    console.log("🎯 Tipo de adminId:", typeof adminId);
    
    // SOLUCIÓN TEMPORAL: Si no tenemos el adminId, intentar obtenerlo del backend
    if (!adminId && user?.usuario === 'Peppapig') {
      console.log("⚠️ ID no disponible para Peppapig, usando ID fijo 10");
      adminId = 10; // ID conocido de Peppapig según el usuario
    }
    
    // Si aún no tenemos adminId, intentar obtenerlo del localStorage o del token
    if (!adminId) {
      console.log("🔍 Intentando recuperar adminId del token...");
      const token = localStorage.getItem('vuelavuela_token') || localStorage.getItem('token');
      
      if (token) {
        // Si es un token JWT válido, extraer del payload
        if (token.includes('.')) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            console.log("🔍 Payload del token JWT:", payload);
            adminId = payload.id;
            console.log("🔍 adminId extraído del token JWT:", adminId);
          } catch (error) {
            console.error("❌ Error decodificando token JWT:", error);
          }
        }
        // Si es un token directo de admin (admin_authenticated_X), extraer el ID
        else if (token.startsWith('admin_authenticated_')) {
          const extractedId = token.replace('admin_authenticated_', '');
          if (!isNaN(Number(extractedId))) {
            adminId = Number(extractedId);
            console.log("🔍 adminId extraído del token directo:", adminId);
          }
        }
      }
    }
    
    if (!adminId) {
      console.error("❌ ID de administrador no disponible para completar perfil");
      console.error("❌ Datos del usuario:", user);
      console.error("❌ Por favor, asegúrese de que el backend esté ejecutándose en http://localhost:4000");
      setErrorMessage('Error: ID de administrador requerido. Verifique que el backend esté ejecutándose y vuelva a iniciar sesión.');
      setShowError(true);
      return;
    }
    
    console.log("✅ ID de administrador encontrado:", adminId, "para el usuario:", user?.usuario);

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

      console.log('Enviando datos a:', `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/admins/${adminId}/complete-profile`);
      
      // Verificar token disponible
      const availableToken = localStorage.getItem('vuelavuela_token') || localStorage.getItem('token');
      console.log('🔑 Token disponible:', availableToken ? 'Sí' : 'No');
      console.log('� Tipo de token:', availableToken?.includes('.') ? 'JWT válido' : 'Token local/falso');
      console.log('�👤 User ID:', adminId);
      
      // Preparar headers
      const headers: any = {};
      
      // Solo agregar Authorization si tenemos un token JWT válido
      if (availableToken && availableToken.includes('.') && availableToken !== 'admin_authenticated' && availableToken !== 'cliente_authenticated') {
        headers['Authorization'] = `Bearer ${availableToken}`;
        console.log('✅ Usando token JWT para autenticación');
      } else {
        console.log('⚠️ No hay token JWT válido - intentando solicitud sin token');
        console.log('💡 Para admins logueados directamente, el backend puede requerir un enfoque diferente');
      }
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/admins/${adminId}/complete-profile`, {
        method: 'PUT',
        headers: headers,
        body: formDataToSend
      });

      // Verificar si la respuesta es realmente JSON
      const contentType = response.headers.get('content-type');
      console.log('🔍 Respuesta completa:', {
        status: response.status,
        statusText: response.statusText,
        contentType: contentType,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      if (!contentType || !contentType.includes('application/json')) {
        // Si no es JSON, obtener el texto para debug
        const responseText = await response.text();
        console.error('❌ Server returned non-JSON response:', responseText.substring(0, 500) + '...');
        
        if (response.status === 404) {
          throw new Error('Ruta no encontrada en el servidor (404). Verifica que la ruta /api/admins/:id/complete-profile esté correctamente configurada en el backend.');
        } else {
          throw new Error('El servidor devolvió una respuesta inválida. Esto generalmente indica que el backend no está ejecutándose correctamente en http://localhost:4000');
        }
      }

      if (response.ok) {
        const data = await response.json();
        
        // 🔥 LIMPIAR FLAG DE PERFIL TEMPORAL AL COMPLETAR EXITOSAMENTE
        console.log('✅ Perfil completado exitosamente - limpiando flag de datos temporales');
        localStorage.removeItem('admin_needs_profile_completion');
        
        setShowSuccess(true);
        setTimeout(() => {
          // Redirigir al perfil normal después del éxito
          router.push("/profile");
        }, 2000);
      } else {
        let errorData;
        try {
          errorData = await response.json();
        } catch (jsonError) {
          console.error('❌ No se pudo parsear error response como JSON');
          if (response.status === 404) {
            throw new Error('El servidor devolvió una respuesta inesperada (404). Verifica que el backend esté funcionando correctamente.');
          } else {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
          }
        }
        throw new Error(errorData.error || `Error ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error('❌ Error completo:', error);
      
      // Determinar el tipo de error más específicamente
      let userMessage = 'Error completando el perfil';
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        userMessage = '🚫 Error de conectividad: No se puede conectar con el servidor backend. Asegúrese de que esté ejecutándose en http://localhost:4000 y que no haya problemas de red.';
      } else if (error instanceof Error) {
        if (error.message.includes('Backend no disponible') || error.message.includes('No se puede conectar')) {
          userMessage = `🚫 ${error.message}`;
        } else if (error.message.includes('respuesta inválida')) {
          userMessage = `⚠️ ${error.message}`;
        } else {
          userMessage = error.message;
        }
      }
      
      setErrorMessage(userMessage);
      setShowError(true);
    } finally {
      setSaving(false);
    }
  };

  if (loading || pageLoading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)",
        }}
      >
        <CircularProgress size={60} sx={{ color: "white" }} />
      </Box>
    );
  }

  return (
    <GradientBackground>
      <FloatingElements currentPage="signup" />
      <Container maxWidth="md" sx={{ py: 4, position: "relative", zIndex: 2 }}>
        <Fade in={!loading} timeout={800}>
          <StyledPaper elevation={0}>
            {/* Header */}
            <Box sx={{ textAlign: "center", mb: 4 }}>
              <Avatar
                sx={{
                  bgcolor: "#ff9800",
                  width: 80,
                  height: 80,
                  mx: "auto",
                  mb: 2,
                  fontSize: "2rem",
                }}
              >
                <Icon name="Settings" sx={{ fontSize: 40 }} />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "#1f2937", mb: 1 }}>
                Completar Perfil de Administrador
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Actualice sus datos personales para completar la configuración de su cuenta
              </Typography>
              
              {/* Backend Status Indicator */}
              {backendStatus !== 'checking' && (
                <Box sx={{ mt: 2, mb: 2 }}>
                  <Alert 
                    severity={backendStatus === 'online' ? 'success' : 'error'}
                    variant="outlined"
                    sx={{ maxWidth: 400, mx: 'auto' }}
                  >
                    <Typography variant="body2">
                      {backendStatus === 'online' 
                        ? '🟢 Conectado al servidor backend' 
                        : '🔴 Sin conexión al servidor backend (localhost:4000)'
                      }
                    </Typography>
                  </Alert>
                </Box>
              )}
            </Box>

            {/* Warning Alert */}
            <Alert severity="warning" sx={{ mb: 3 }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                🔄 Completación de Perfil Requerida
              </Typography>
              <Typography variant="body2">
                Debe actualizar todos los campos resaltados que contienen datos temporales generados automáticamente.
              </Typography>
            </Alert>

            {/* Form */}
            <Stack spacing={3}>
              {/* Basic Info */}
              <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                Información Personal
              </Typography>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <HighlightedTextField
                  fullWidth
                  label="Cédula"
                  value={formData.cedula}
                  onChange={(e) => handleInputChange('cedula', e.target.value)}
                  error={!!validationErrors.cedula}
                  helperText={validationErrors.cedula || "Ingrese su número de cédula real"}
                  highlighted={true}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Badge" sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <HighlightedTextField
                  fullWidth
                  label="Nombre"
                  value={formData.nombre}
                  onChange={(e) => handleInputChange('nombre', e.target.value)}
                  error={!!validationErrors.nombre}
                  helperText={validationErrors.nombre || "Ingrese su nombre real"}
                  highlighted={true}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Person" sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <HighlightedTextField
                  fullWidth
                  label="Apellido"
                  value={formData.apellido}
                  onChange={(e) => handleInputChange('apellido', e.target.value)}
                  error={!!validationErrors.apellido}
                  helperText={validationErrors.apellido || "Ingrese su apellido real"}
                  highlighted={true}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Person" sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <HighlightedTextField
                  fullWidth
                  label="Fecha de Nacimiento"
                  type="date"
                  value={formData.fechaNacimiento}
                  onChange={(e) => handleInputChange('fechaNacimiento', e.target.value)}
                  error={!!validationErrors.fechaNacimiento}
                  helperText={validationErrors.fechaNacimiento || "Ingrese su fecha de nacimiento real"}
                  highlighted={true}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="CalendarToday" sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <StyledFormControl fullWidth highlighted={true}>
                <InputLabel>Género</InputLabel>
                <Select
                  value={formData.genero}
                  label="Género"
                  onChange={(e) => handleInputChange('genero', e.target.value)}
                  error={!!validationErrors.genero}
                  startAdornment={
                    <InputAdornment position="start">
                      <Icon name="Wc" sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="masculino">Masculino</MenuItem>
                  <MenuItem value="femenino">Femenino</MenuItem>
                  <MenuItem value="otro">Otro</MenuItem>
                  <MenuItem value="no_especificado">Prefiero no especificar</MenuItem>
                </Select>
              </StyledFormControl>
              {validationErrors.genero && (
                <Typography variant="caption" color="error">
                  {validationErrors.genero}
                </Typography>
              )}

              {/* Address Info */}
              <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937", mt: 2 }}>
                Información de Dirección
              </Typography>

              <HighlightedTextField
                fullWidth
                label="Dirección de Facturación"
                value={formData.direccionFacturacion}
                onChange={(e) => handleInputChange('direccionFacturacion', e.target.value)}
                error={!!validationErrors.direccionFacturacion}
                helperText={validationErrors.direccionFacturacion || "Ingrese su dirección real"}
                highlighted={true}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Home" sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                }}
              />

              <Box sx={{ display: 'flex', gap: 2 }}>
                <StyledAutocomplete
                  fullWidth
                  options={countries}
                  autoHighlight
                  getOptionLabel={(option: any) => option?.name || ''}
                  value={selectedCountry}
                  onChange={(_, newValue: any) => {
                    setSelectedCountry(newValue);
                    handleInputChange('pais', newValue?.name || '');
                  }}
                  highlighted={!formData.pais.trim()}
                  renderInput={(params) => (
                    <HighlightedTextField
                      {...params}
                      label="País"
                      placeholder="Escribe para buscar..."
                      variant="outlined"
                      error={!!validationErrors.pais}
                      helperText={validationErrors.pais}
                      highlighted={!formData.pais.trim()}
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <InputAdornment position="start">
                            <Icon name="Public" sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
                <StyledAutocomplete
                  fullWidth
                  options={states}
                  autoHighlight
                  getOptionLabel={(option: any) => option?.name || ''}
                  value={selectedState}
                  onChange={(_, newValue: any) => {
                    setSelectedState(newValue);
                    handleInputChange('estado', newValue?.name || '');
                  }}
                  disabled={!selectedCountry}
                  highlighted={!formData.estado.trim()}
                  renderInput={(params) => (
                    <HighlightedTextField
                      {...params}
                      label={`Estado/Provincia${states.length === 0 && selectedCountry ? ' (No disponible)' : ''}`}
                      placeholder={
                        !selectedCountry 
                          ? "Selecciona el país primero" 
                          : states.length === 0 
                            ? "Este país no tiene estados/provincias" 
                            : "Escribe para buscar..."
                      }
                      variant="outlined"
                      highlighted={!formData.estado.trim()}
                      helperText={
                        states.length === 0 && selectedCountry 
                          ? "Este país no requiere estado/provincia" 
                          : "Ingrese su estado o provincia real"
                      }
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <InputAdornment position="start">
                            <Icon name="LocationCity" sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
              </Box>

              <StyledAutocomplete
                fullWidth
                options={cities}
                autoHighlight
                getOptionLabel={(option: any) => option?.name || ''}
                value={cities.find((city: any) => city.name === formData.ciudad) || null}
                onChange={(_, newValue: any) => {
                  handleInputChange('ciudad', newValue?.name || '');
                }}
                disabled={!selectedState && states.length > 0}
                highlighted={!formData.ciudad.trim()}
                renderInput={(params) => (
                  <HighlightedTextField
                    {...params}
                    label={`Ciudad${cities.length === 0 && (selectedState || states.length === 0) && selectedCountry ? ' (No disponible)' : ''}`}
                    placeholder={
                      !selectedCountry 
                        ? "Selecciona el país primero"
                        : states.length === 0 
                          ? "Este país no tiene ciudades específicas"
                          : !selectedState 
                            ? "Selecciona el estado primero" 
                            : cities.length === 0 
                              ? "Este estado no tiene ciudades específicas"
                              : "Escribe para buscar..."
                    }
                    variant="outlined"
                    highlighted={!formData.ciudad.trim()}
                    helperText={
                      cities.length === 0 && (selectedState || states.length === 0) && selectedCountry 
                        ? "Esta ubicación no requiere ciudad específica" 
                        : "Ingrese su ciudad real"
                    }
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="LocationOn" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />

              {/* Security Info */}
              <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937", mt: 2 }}>
                Configuración de Seguridad (Opcional)
              </Typography>

              <Alert severity="info">
                <Typography variant="body2">
                  Puede cambiar su contraseña ahora o mantener la actual.
                </Typography>
              </Alert>

              {/* Profile Photo */}
              <Box sx={{ textAlign: 'center', my: 3 }}>
                <Avatar
                  src={imagePreview || undefined}
                  sx={{
                    width: 120,
                    height: 120,
                    bgcolor: "#058ED0",
                    fontSize: "3rem",
                    fontWeight: "bold",
                    border: "4px solid #058ED0",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  {formData.nombre && formData.apellido 
                    ? `${formData.nombre.charAt(0)}${formData.apellido.charAt(0)}`.toUpperCase()
                    : user?.nombre?.charAt(0).toUpperCase()
                  }
                </Avatar>
                
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="image-upload"
                  type="file"
                  onChange={handleImageChange}
                />
                <label htmlFor="image-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<Icon name="PhotoCamera" />}
                    sx={{
                      borderColor: "#058ED0",
                      color: "#058ED0",
                      "&:hover": {
                        backgroundColor: "rgba(5, 142, 208, 0.1)",
                        borderColor: "#0369a1",
                      }
                    }}
                  >
                    Subir Foto de Perfil
                  </Button>
                </label>
              </Box>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  label="Nueva Contraseña (Opcional)"
                  type="password"
                  value={formData.nuevaContrasena}
                  onChange={(e) => handleInputChange('nuevaContrasena', e.target.value)}
                  error={!!validationErrors.nuevaContrasena}
                  helperText={validationErrors.nuevaContrasena || "Deje en blanco para mantener la actual"}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Lock" sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  fullWidth
                  label="Confirmar Nueva Contraseña"
                  type="password"
                  value={formData.confirmarContrasena}
                  onChange={(e) => handleInputChange('confirmarContrasena', e.target.value)}
                  error={!!validationErrors.confirmarContrasena}
                  helperText={validationErrors.confirmarContrasena}
                  disabled={!formData.nuevaContrasena}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Lock" sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* Submit Button */}
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={saving || backendStatus === 'offline'}
                startIcon={saving ? <CircularProgress size={20} /> : <Icon name="CheckCircle" />}
                sx={{
                  background: backendStatus === 'offline' 
                    ? "linear-gradient(45deg, #9e9e9e, #757575)" 
                    : "linear-gradient(45deg, #058ED0, #0369a1)",
                  color: "white",
                  fontWeight: "bold",
                  px: 4,
                  py: 1.5,
                  fontSize: "1rem",
                  "&:hover": {
                    background: backendStatus === 'offline' 
                      ? "linear-gradient(45deg, #9e9e9e, #757575)" 
                      : "linear-gradient(45deg, #0369a1, #1e40af)",
                  },
                  "&:disabled": {
                    background: "linear-gradient(45deg, #9e9e9e, #757575)",
                    color: "white",
                  }
                }}
              >
                {saving 
                  ? "Guardando..." 
                  : backendStatus === 'offline' 
                    ? "Sin conexión al servidor" 
                    : "Completar Perfil"
                }
              </Button>
            </Stack>
          </StyledPaper>
        </Fade>
      </Container>

      {/* Snackbars */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" onClose={() => setShowSuccess(false)} sx={{ width: "100%" }}>
          ¡Perfil completado exitosamente! Redirigiendo...
        </Alert>
      </Snackbar>

      <Snackbar
        open={showError}
        autoHideDuration={6000}
        onClose={() => setShowError(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="error" onClose={() => setShowError(false)} sx={{ width: "100%" }}>
          {errorMessage}
        </Alert>
      </Snackbar>
    </GradientBackground>
  );
}