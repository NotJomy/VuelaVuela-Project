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
        <StyledPaper>
          <Typography
            variant="h4"
            gutterBottom
            sx={{
              fontWeight: "bold",
              color: "#1e293b",
              textAlign: "center",
              mb: 4,
            }}
          >
            Completar Perfil de Administrador
          </Typography>

          {backendStatus === 'offline' && (
            <Alert 
              severity="error" 
              sx={{ mb: 3 }}
              action={
                <Button 
                  color="inherit" 
                  size="small" 
                  onClick={() => window.location.reload()}
                >
                  Reintentar
                </Button>
              }
            >
              🚫 Backend no disponible. Asegúrese de que el servidor esté ejecutándose en http://localhost:4000
            </Alert>
          )}

          <Box component="form" sx={{ mt: 3 }}>
            <Stack spacing={3}>
              {/* Avatar Upload */}
              <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
                <Box sx={{ position: "relative" }}>
                  <Avatar
                    src={imagePreview || undefined}
                    sx={{
                      width: 120,
                      height: 120,
                      bgcolor: "#0ea5e9",
                      cursor: "pointer",
                      border: "4px solid white",
                      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.15)",
                    }}
                    onClick={() => document.getElementById("avatar-upload")?.click()}
                  >
                    <Icon name="Camera" />
                  </Avatar>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: "none" }}
                  />
                </Box>
              </Box>

              {/* Información Personal */}
              <Typography variant="h6" sx={{ color: "#1e293b", fontWeight: "600", mt: 3 }}>
                📋 Información Personal
              </Typography>

              <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                <HighlightedTextField
                  fullWidth
                  label="Cédula"
                  value={formData.cedula}
                  onChange={(e) => handleInputChange('cedula', e.target.value)}
                  error={!!validationErrors.cedula}
                  helperText={validationErrors.cedula}
                  highlighted={!!validationErrors.cedula}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Badge" />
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
                  helperText={validationErrors.nombre}
                  highlighted={!!validationErrors.nombre}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="User" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Stack>

              <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                <HighlightedTextField
                  fullWidth
                  label="Apellido"
                  value={formData.apellido}
                  onChange={(e) => handleInputChange('apellido', e.target.value)}
                  error={!!validationErrors.apellido}
                  helperText={validationErrors.apellido}
                  highlighted={!!validationErrors.apellido}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="User" />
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
                  helperText={validationErrors.fechaNacimiento}
                  highlighted={!!validationErrors.fechaNacimiento}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Calendar" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Stack>

              <StyledFormControl 
                fullWidth 
                error={!!validationErrors.genero}
                highlighted={!!validationErrors.genero}
              >
                <InputLabel>Género</InputLabel>
                <Select
                  value={formData.genero}
                  label="Género"
                  onChange={(e) => handleInputChange('genero', e.target.value)}
                  startAdornment={
                    <InputAdornment position="start">
                      <Icon name="Users" />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="Masculino">Masculino</MenuItem>
                  <MenuItem value="Femenino">Femenino</MenuItem>
                  <MenuItem value="Otro">Otro</MenuItem>
                </Select>
                {validationErrors.genero && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {validationErrors.genero}
                  </Typography>
                )}
              </StyledFormControl>

              {/* Información de Ubicación */}
              <Typography variant="h6" sx={{ color: "#1e293b", fontWeight: "600", mt: 3 }}>
                📍 Información de Ubicación
              </Typography>

              <HighlightedTextField
                fullWidth
                label="Dirección de Facturación"
                value={formData.direccionFacturacion}
                onChange={(e) => handleInputChange('direccionFacturacion', e.target.value)}
                error={!!validationErrors.direccionFacturacion}
                helperText={validationErrors.direccionFacturacion}
                highlighted={!!validationErrors.direccionFacturacion}
                multiline
                rows={2}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Place" />
                    </InputAdornment>
                  ),
                }}
              />

              {isClient && (
                <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                  <StyledAutocomplete
                    fullWidth
                    options={countries}
                    getOptionLabel={(option: any) => option.name || ''}
                    value={selectedCountry}
                    onChange={(event, newValue: any) => {
                      setSelectedCountry(newValue);
                      handleInputChange('pais', newValue?.name || '');
                    }}
                    highlighted={!!validationErrors.pais}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="País"
                        error={!!validationErrors.pais}
                        helperText={validationErrors.pais}
                        InputProps={{
                          ...params.InputProps,
                          startAdornment: (
                            <InputAdornment position="start">
                              <Icon name="Public" />
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />

                  {states.length > 0 && (
                    <StyledAutocomplete
                      fullWidth
                      options={states}
                      getOptionLabel={(option: any) => option.name || ''}
                      value={selectedState}
                      onChange={(event, newValue: any) => {
                        setSelectedState(newValue);
                        handleInputChange('estado', newValue?.name || '');
                      }}
                      highlighted={!!validationErrors.estado}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Estado/Provincia"
                          error={!!validationErrors.estado}
                          helperText={validationErrors.estado}
                          InputProps={{
                            ...params.InputProps,
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon name="LocationOn" />
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  )}
                </Stack>
              )}

              {isClient && cities.length > 0 && (
                <StyledAutocomplete
                  fullWidth
                  options={cities}
                  getOptionLabel={(option: any) => option.name || ''}
                  value={cities.find(city => city.name === formData.ciudad) || null}
                  onChange={(event, newValue: any) => {
                    handleInputChange('ciudad', newValue?.name || '');
                  }}
                  highlighted={!!validationErrors.ciudad}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Ciudad"
                      error={!!validationErrors.ciudad}
                      helperText={validationErrors.ciudad}
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <InputAdornment position="start">
                            <Icon name="Business" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
              )}

              {/* Cambio de Contraseña (Opcional) */}
              <Typography variant="h6" sx={{ color: "#1e293b", fontWeight: "600", mt: 3 }}>
                🔐 Cambio de Contraseña (Opcional)
              </Typography>

              <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                <HighlightedTextField
                  fullWidth
                  label="Nueva Contraseña"
                  type="password"
                  value={formData.nuevaContrasena}
                  onChange={(e) => handleInputChange('nuevaContrasena', e.target.value)}
                  error={!!validationErrors.nuevaContrasena}
                  helperText={validationErrors.nuevaContrasena || "Dejar vacío para mantener la contraseña actual"}
                  highlighted={!!validationErrors.nuevaContrasena}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Lock" />
                      </InputAdornment>
                    ),
                  }}
                />
                <HighlightedTextField
                  fullWidth
                  label="Confirmar Nueva Contraseña"
                  type="password"
                  value={formData.confirmarContrasena}
                  onChange={(e) => handleInputChange('confirmarContrasena', e.target.value)}
                  error={!!validationErrors.confirmarContrasena}
                  helperText={validationErrors.confirmarContrasena}
                  highlighted={!!validationErrors.confirmarContrasena}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Lock" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Stack>

              {/* Botón de Envío */}
              <Fade in={true} timeout={1000}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleSubmit}
                  disabled={saving || backendStatus === 'offline'}
                  sx={{
                    mt: 4,
                    py: 2,
                    background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
                    borderRadius: "12px",
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    textTransform: "none",
                    boxShadow: "0 8px 24px rgba(14, 165, 233, 0.25)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
                      boxShadow: "0 12px 32px rgba(14, 165, 233, 0.35)",
                      transform: "translateY(-2px)",
                    },
                    "&:disabled": {
                      background: "rgba(0, 0, 0, 0.12)",
                      color: "rgba(0, 0, 0, 0.26)",
                    },
                  }}
                  startIcon={
                    saving ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <Icon name="CheckCircle" />
                    )
                  }
                >
                  {saving ? "Completando Perfil..." : "Completar Perfil"}
                </Button>
              </Fade>
            </Stack>
          </Box>
        </StyledPaper>
      </Container>

      <Snackbar open={showSuccess} autoHideDuration={3000} onClose={() => setShowSuccess(false)}>
        <Alert severity="success">¡Perfil completado exitosamente!</Alert>
      </Snackbar>

      <Snackbar open={showError} autoHideDuration={6000} onClose={() => setShowError(false)}>
        <Alert severity="error">{errorMessage}</Alert>
      </Snackbar>
    </GradientBackground>
  );
}
