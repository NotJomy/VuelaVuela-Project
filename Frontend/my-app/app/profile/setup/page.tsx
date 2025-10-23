"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Container,
  TextField,
  Button,
  Typography,
  Alert,
  Fade,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Box,
  InputAdornment,
  CircularProgress,
  IconButton,
  MenuItem,
  Autocomplete,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";
import { styled } from "@mui/material/styles";
import { Country, State, City } from "country-state-city";
import { Icon } from "../../../src/components";
import { TailwindStyles, MuiStyles } from "../../../src/styles/tailwind-components";
import { useAuth } from "../../../src/contexts/AuthContext";
import { apiService } from "../../../src/services/api";

interface ProfileData {
  nombre: string;
  apellido: string;
  cedula: string;
  pais: string;
  fechaNacimiento: string;
  genero: string;
  direccionFacturacion: string;
  estado: string;
  ciudad: string;
}

interface ProfileErrors {
  nombre?: string;
  apellido?: string;
  cedula?: string;
  pais?: string;
  fechaNacimiento?: string;
  genero?: string;
  direccionFacturacion?: string;
  estado?: string;
  ciudad?: string;
}

// Calcular fechas para el DatePicker
const today = new Date();
const maxDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate()).toISOString().split('T')[0];
const minDate = new Date(1925, 0, 1).toISOString().split('T')[0];

// Componente personalizado para DatePicker y campos normales
const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "white",
    borderRadius: "12px",
    "&:hover": {
      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: "#10b981",
      },
    },
    "&.Mui-focused": {
      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: "#10b981",
      },
    },
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#10b981",
  },
}));

const DatePickerTextField = React.forwardRef<HTMLDivElement, any>((props, ref) => {
  const { 
    sectionListRef, 
    areAllSectionsEmpty,
    enableAccessibleFieldDOMStructure,
    timezoneToRender,
    ...filteredProps 
  } = props;
  return <StyledTextField {...filteredProps} ref={ref} />;
});

// Los estilos ahora se importan desde tailwind-components.ts

export default function ProfileSetupPage() {
  const router = useRouter();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();

  const [profileData, setProfileData] = useState<ProfileData>({
    nombre: "",
    apellido: "",
    cedula: "",
    pais: "",
    fechaNacimiento: "",
    genero: "",
    direccionFacturacion: "",
    estado: "",
    ciudad: "",
  });

  const [errors, setErrors] = useState<ProfileErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  
  // Estados para foto de perfil
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);



  // Géneros disponibles (valores deben coincidir exactamente con el constraint de BD)
  const genders = [
    { value: "Masculino", label: "Masculino" },
    { value: "Femenino", label: "Femenino" },
    { value: "Otro", label: "Otro" },
  ];

  // Estados para dropdowns dependientes
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);

  // Asegurar que estamos en el cliente para evitar problemas de hidratación
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Cargar países al inicializar el componente
  useEffect(() => {
    if (isClient) {
      const allCountries = Country.getAllCountries();
      setCountries(allCountries);
    }
  }, [isClient]);

  // Actualizar estados cuando cambia el país
  useEffect(() => {
    if (selectedCountry) {
      const countryStates = State.getStatesOfCountry(selectedCountry.isoCode);
      setStates(countryStates);
      setCities([]); // Limpiar ciudades cuando cambia el país
      setSelectedState(null);
      
      // Limpiar campos dependientes
      setProfileData(prev => ({ ...prev, estado: "", ciudad: "" }));
    } else {
      setStates([]);
      setCities([]);
      setSelectedState(null);
      setProfileData(prev => ({ ...prev, estado: "", ciudad: "" }));
    }
  }, [selectedCountry]);

  // Actualizar ciudades cuando cambia el estado
  useEffect(() => {
    if (selectedState && selectedCountry) {
      const stateCities = City.getCitiesOfState(selectedCountry.isoCode, selectedState.isoCode);
      setCities(stateCities);
      
      // Limpiar campo de ciudad cuando cambia el estado
      setProfileData(prev => ({ ...prev, ciudad: "" }));
    } else if (selectedCountry && states.length === 0) {
      // Si el país no tiene estados, cargar ciudades del país directamente
      const countryCities = City.getCitiesOfCountry(selectedCountry.isoCode);
      setCities(countryCities || []);
      
      // Limpiar campo de ciudad
      setProfileData(prev => ({ ...prev, ciudad: "" }));
    } else {
      setCities([]);
      setProfileData(prev => ({ ...prev, ciudad: "" }));
    }
  }, [selectedState, selectedCountry, states]);

  // Función para manejar la subida de imagen
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setSubmitError("La imagen debe ser menor a 5MB");
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        setSubmitError("Por favor seleccione un archivo de imagen válido");
        return;
      }

      // Store the file for upload
      setProfileImageFile(file);

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setProfileImage(result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Función para eliminar la imagen
  const handleRemoveImage = () => {
    setProfileImage(null);
    setProfileImageFile(null);
    
    // Reset file input
    const fileInput = document.getElementById('profile-image-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  // Verificar autenticación y permisos
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push("/password/login");
      return;
    }

    if (!isAdmin) {
      router.push("/");
      return;
    }

    // Los campos se mantienen vacíos para que el admin los complete desde cero
  }, [user, isAdmin, router, authLoading]);

  const validateForm = (): boolean => {
    const newErrors: ProfileErrors = {};
    let isValid = true;

    // Validaciones básicas
    if (!profileData.nombre.trim()) {
      newErrors.nombre = "El nombre es requerido";
      isValid = false;
    } else if (profileData.nombre.trim().length < 2) {
      newErrors.nombre = "El nombre debe tener al menos 2 caracteres";
      isValid = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(profileData.nombre.trim())) {
      newErrors.nombre = "El nombre solo puede contener letras y espacios";
      isValid = false;
    }

    if (!profileData.apellido.trim()) {
      newErrors.apellido = "El apellido es requerido";
      isValid = false;
    } else if (profileData.apellido.trim().length < 2) {
      newErrors.apellido = "El apellido debe tener al menos 2 caracteres";
      isValid = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(profileData.apellido.trim())) {
      newErrors.apellido = "El apellido solo puede contener letras y espacios";
      isValid = false;
    }

    if (!profileData.pais.trim()) {
      newErrors.pais = "El país es requerido";
      isValid = false;
    }

    if (!profileData.cedula.trim()) {
      newErrors.cedula = "La cédula es requerida";
      isValid = false;
    } else if (!/^\d{6,12}$/.test(profileData.cedula)) {
      newErrors.cedula = "La cédula debe tener entre 6 y 12 dígitos";
      isValid = false;
    }

    if (!profileData.fechaNacimiento) {
      newErrors.fechaNacimiento = "La fecha de nacimiento es requerida";
      isValid = false;
    } else {
      const birthDate = new Date(profileData.fechaNacimiento);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 18 || age > 100) {
        newErrors.fechaNacimiento = "Debe ser mayor de 18 años";
        isValid = false;
      }
    }

    if (!profileData.genero) {
      newErrors.genero = "El género es requerido";
      isValid = false;
    }

    if (!profileData.direccionFacturacion.trim()) {
      newErrors.direccionFacturacion = "La dirección de facturación es requerida";
      isValid = false;
    } else if (profileData.direccionFacturacion.trim().length < 10) {
      newErrors.direccionFacturacion = "La dirección debe tener al menos 10 caracteres";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setSubmitError("Por favor corrige los errores en el formulario");
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      // Preparar datos para enviar (usando los nombres exactos del backend)
      const profileDataToSend = {
        cedula: parseInt(profileData.cedula),
        nombre: profileData.nombre.trim(),
        apellido: profileData.apellido.trim(),
        fechaNacimiento: profileData.fechaNacimiento,
        genero: profileData.genero,
        direccionFacturacion: profileData.direccionFacturacion.trim(),
        pais: profileData.pais.trim(),
        estado: profileData.estado?.trim() || undefined,
        ciudad: profileData.ciudad?.trim() || undefined,
      };

      console.log('🚀 Enviando datos del perfil:', profileDataToSend);
      console.log('🖼️ Archivo de imagen:', profileImageFile);

      // Verificar que el usuario esté logueado y tenga ID
      if (!user?.idadmin) {
        throw new Error("Usuario no autenticado o sin ID de administrador");
      }

      // Llamar a la API para completar el perfil del administrador
      const updatedAdmin = await apiService.completeAdminProfile(
        user.idadmin, 
        profileDataToSend, 
        profileImageFile || undefined
      );

      console.log('✅ Perfil actualizado exitosamente:', updatedAdmin);
      
      setSubmitSuccess(true);
      
      // Redirigir al panel admin después de 2 segundos
      setTimeout(() => {
        router.push("/panel-admin");
      }, 2000);

    } catch (error: any) {
      console.error("❌ Error updating profile:", error);
      setSubmitError(error.message || "Error al actualizar el perfil");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof ProfileData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    let value = e.target.value;

    // Validaciones por campo
    if (field === "nombre" || field === "apellido") {
      // Solo texto, máximo 50 caracteres
      value = value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]/g, '');
      if (value.length > 50) {
        value = value.substring(0, 50);
      }
    } else if (field === "cedula") {
      // Solo números, máximo 10 caracteres
      value = value.replace(/[^0-9]/g, '');
      if (value.length > 10) {
        value = value.substring(0, 10);
      }
    } else if (field === "direccionFacturacion") {
      // Máximo 200 caracteres
      if (value.length > 200) {
        value = value.substring(0, 200);
      }
    }

    setProfileData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Limpiar error del campo cuando el usuario comience a escribir
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  const handleBackClick = () => {
    setShowExitDialog(true);
  };

  const handleExitConfirm = () => {
    logout();
    router.push("/password/login");
  };

  const handleExitCancel = () => {
    setShowExitDialog(false);
  };

  // Mostrar pantalla de carga mientras se verifica la autenticación
  if (authLoading) {
    return (
      <div className={TailwindStyles.adminLoadingBackground}>
        <div className={TailwindStyles.adminLoadingCard}>
          <div className={TailwindStyles.adminLoadingSpinner}></div>
          <Typography variant="h6" className={TailwindStyles.adminLoadingText}>
            Verificando sesión...
          </Typography>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className={TailwindStyles.adminGradientBackground}>
      <Container maxWidth="lg" className="py-8 min-h-screen">
        <Fade in timeout={800}>
          <div>
            {/* Formulario unificado */}
            <div className={TailwindStyles.adminDashboardCard}>
              <div className="mb-6">
                <Typography variant="h4" className={TailwindStyles.adminWelcomeTitle}>
                  Completar Perfil de Administrador
                </Typography>
                <Typography variant="body1" className={TailwindStyles.adminWelcomeDescription}>
                  Complete su información personal para finalizar la configuración de su cuenta
                </Typography>
              </div>

              {submitSuccess && (
                <Alert 
                  severity="success" 
                  sx={{ mb: 4, borderRadius: 2 }}
                >
                  ¡Perfil actualizado exitosamente! Redirigiendo al panel...
                </Alert>
              )}

              {submitError && (
                <Alert 
                  severity="error" 
                  sx={{ mb: 4, borderRadius: 2 }}
                  onClose={() => setSubmitError(null)}
                >
                  {submitError}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit} sx={{ mt: 4 }}>
                {/* Foto de Perfil */}
                <div className="flex flex-col items-center space-y-4 mb-8">
                  <Typography 
                    variant="h6" 
                    sx={{
                      ...MuiStyles.sectionTitle,
                      color: "#374151",
                    }}
                  >
                    Foto de Perfil
                  </Typography>
                  
                  <div className="relative inline-block">
                    <div
                      className="w-32 h-32 rounded-full border-4 border-green-500 flex items-center justify-center cursor-pointer transition-all duration-300 hover:border-green-600 hover:shadow-lg"
                      style={{
                        backgroundColor: profileImage ? 'transparent' : '#f0fdf4',
                        backgroundImage: profileImage ? `url(${profileImage})` : 'none',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                      onClick={() => {
                        if (!profileImage) {
                          document.getElementById('profile-image-upload')?.click();
                        }
                      }}
                    >
                      {!profileImage && (
                        <div className="text-center">
                          <Icon name="Camera" sx={{ fontSize: 32, color: "#10b981", mb: 1 }} />
                          <p className="text-xs text-green-600 font-medium">Subir foto</p>
                        </div>
                      )}
                    </div>
                    
                    {profileImage && (
                      <div className="absolute -top-2 -right-2 flex gap-1">
                        <IconButton
                          size="small"
                          onClick={() => document.getElementById('profile-image-upload')?.click()}
                          sx={{
                            backgroundColor: "#10b981",
                            color: "white",
                            width: 28,
                            height: 28,
                            "&:hover": {
                              backgroundColor: "#059669",
                            },
                          }}
                        >
                          <Icon name="Edit" sx={{ fontSize: 16 }} />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={handleRemoveImage}
                          sx={{
                            backgroundColor: "#dc2626",
                            color: "white",
                            width: 28,
                            height: 28,
                            "&:hover": {
                              backgroundColor: "#b91c1c",
                            },
                          }}
                        >
                          <Icon name="Delete" sx={{ fontSize: 16 }} />
                        </IconButton>
                      </div>
                    )}
                    
                    <input
                      accept="image/*"
                      style={{ display: "none" }}
                      id="profile-image-upload"
                      type="file"
                      onChange={handleImageUpload}
                    />
                  </div>
                  
                  <p className="text-sm text-slate-600 text-center max-w-md">
                    {profileImage 
                      ? "Haz clic en el ícono de editar para cambiar la foto o en eliminar para quitarla" 
                      : "Haz clic en el círculo para subir una foto de perfil (máx. 5MB)"
                    }
                  </p>
                </div>

                {/* Información Básica */}
                <Typography 
                  variant="h6" 
                  sx={{
                    ...MuiStyles.sectionTitle,
                    color: "#374151",
                  }}
                >
                  Información Básica
                </Typography>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {/* Nombre */}
                  <StyledTextField
                    fullWidth
                    label="Nombre"
                    placeholder="Ingrese su nombre completo"
                    value={profileData.nombre}
                    onChange={handleInputChange("nombre")}
                    error={!!errors.nombre}
                    helperText={errors.nombre}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="Person" sx={{ color: "#10b981" }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Apellido */}
                  <StyledTextField
                    fullWidth
                    label="Apellido"
                    placeholder="Ingrese su apellido completo"
                    value={profileData.apellido}
                    onChange={handleInputChange("apellido")}
                    error={!!errors.apellido}
                    helperText={errors.apellido}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="Person" sx={{ color: "#10b981" }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Cédula */}
                  <StyledTextField
                    fullWidth
                    label="Cédula"
                    placeholder="Número de documento de identidad"
                    value={profileData.cedula}
                    onChange={handleInputChange("cedula")}
                    error={!!errors.cedula}
                    helperText={errors.cedula}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="Badge" sx={{ color: "#10b981" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </div>



                {/* Información de Ubicación */}
                <Typography 
                  variant="h6" 
                  sx={{
                    ...MuiStyles.sectionTitle,
                    color: "#374151",
                  }}
                >
                  Información de Ubicación
                </Typography>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {/* País */}
                  <Autocomplete
                    options={countries}
                    autoHighlight
                    getOptionLabel={(option: any) => option.name}
                    value={selectedCountry}
                    onChange={(_, newValue: any) => {
                      setSelectedCountry(newValue);
                      setProfileData(prev => ({ ...prev, pais: newValue?.name || "" }));
                      
                      // Limpiar error del campo
                      if (errors.pais) {
                        setErrors(prev => ({ ...prev, pais: undefined }));
                      }
                    }}
                    renderInput={(params) => (
                      <StyledTextField
                        {...params}
                        label="País"
                        placeholder="Escribe para buscar..."
                        variant="outlined"
                        error={!!errors.pais}
                        helperText={errors.pais}
                        InputProps={{
                          ...params.InputProps,
                          startAdornment: (
                            <InputAdornment position="start">
                              <Icon name="Public" sx={{ color: "#10b981" }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />

                  {/* Estado/Departamento */}
                  <Autocomplete
                    options={states}
                    autoHighlight
                    getOptionLabel={(option: any) => option.name}
                    value={selectedState}
                    onChange={(_, newValue: any) => {
                      setSelectedState(newValue);
                      setProfileData(prev => ({ ...prev, estado: newValue?.name || "" }));
                      
                      // Limpiar error del campo
                      if (errors.estado) {
                        setErrors(prev => ({ ...prev, estado: undefined }));
                      }
                    }}
                    disabled={!selectedCountry}
                    renderInput={(params) => (
                      <StyledTextField
                        {...params}
                        label={`Estado/Departamento${states.length === 0 && selectedCountry ? ' (No disponible)' : ''}`}
                        placeholder={
                          !selectedCountry 
                            ? "Selecciona el país primero" 
                            : states.length === 0 
                              ? "Este país no tiene estados/departamentos" 
                              : "Escribe para buscar..."
                        }
                        variant="outlined"
                        error={!!errors.estado}
                        helperText={
                          errors.estado || 
                          (states.length === 0 && selectedCountry ? "Este país no requiere estado/departamento" : "")
                        }
                        InputProps={{
                          ...params.InputProps,
                          startAdornment: (
                            <InputAdornment position="start">
                              <Icon name="LocationOn" sx={{ 
                                color: !selectedCountry ? "#d1d5db" : "#10b981" 
                              }} />
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            backgroundColor: !selectedCountry ? "#f9fafb" : "white",
                            "&.Mui-disabled": {
                              backgroundColor: "#f9fafb",
                              color: "#9ca3af"
                            }
                          }
                        }}
                      />
                    )}
                  />

                  {/* Ciudad */}
                  <Autocomplete
                    options={cities}
                    autoHighlight
                    getOptionLabel={(option: any) => option.name}
                    value={cities.find(city => city.name === profileData.ciudad) || null}
                    onChange={(_, newValue: any) => {
                      setProfileData(prev => ({ ...prev, ciudad: newValue?.name || "" }));
                      
                      // Limpiar error del campo
                      if (errors.ciudad) {
                        setErrors(prev => ({ ...prev, ciudad: undefined }));
                      }
                    }}
                    disabled={!selectedCountry || (!selectedState && states.length > 0)}
                    renderInput={(params) => (
                      <StyledTextField
                        {...params}
                        label={`Ciudad${cities.length === 0 && (selectedState || states.length === 0) && selectedCountry ? ' (No disponible)' : ''}`}
                        placeholder={
                          !selectedCountry 
                            ? "Selecciona el país primero"
                            : (!selectedState && states.length > 0)
                              ? "Selecciona el estado primero" 
                            : states.length === 0 
                              ? "Este país no tiene ciudades específicas"
                              : cities.length === 0 
                                ? "Este estado no tiene ciudades específicas"
                                : "Escribe para buscar..."
                        }
                        variant="outlined"
                        error={!!errors.ciudad}
                        helperText={
                          errors.ciudad || 
                          (cities.length === 0 && (selectedState || states.length === 0) && selectedCountry ? "Esta ubicación no requiere ciudad específica" : "")
                        }
                        InputProps={{
                          ...params.InputProps,
                          startAdornment: (
                            <InputAdornment position="start">
                              <Icon name="LocationCity" sx={{ 
                                color: (!selectedCountry || (!selectedState && states.length > 0)) 
                                  ? "#d1d5db" : "#10b981" 
                              }} />
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            backgroundColor: (!selectedCountry || (!selectedState && states.length > 0)) 
                              ? "#f9fafb" : "white",
                            "&.Mui-disabled": {
                              backgroundColor: "#f9fafb",
                              color: "#9ca3af"
                            }
                          }
                        }}
                      />
                    )}
                  />
                </div>

                {/* Información Personal Adicional */}
                <Typography 
                  variant="h6" 
                  sx={{
                    ...MuiStyles.sectionTitle,
                    color: "#374151",
                  }}
                >
                  Información Personal Adicional
                </Typography>
                
                <div className={TailwindStyles.formGrid + " mb-8"}>
                  {/* Fecha de Nacimiento */}
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="Fecha de Nacimiento"
                      value={profileData.fechaNacimiento ? dayjs(profileData.fechaNacimiento) : null}
                      onChange={(newValue: dayjs.Dayjs | null) => {
                        if (newValue) {
                          const formattedDate = newValue.format("YYYY-MM-DD");
                          setProfileData(prev => ({
                            ...prev,
                            fechaNacimiento: formattedDate,
                          }));
                          
                          // Limpiar error del campo
                          if (errors.fechaNacimiento) {
                            setErrors(prev => ({
                              ...prev,
                              fechaNacimiento: undefined,
                            }));
                          }
                        } else {
                          setProfileData(prev => ({
                            ...prev,
                            fechaNacimiento: "",
                          }));
                        }
                      }}
                      maxDate={dayjs(maxDate)}
                      minDate={dayjs(minDate)}
                      enableAccessibleFieldDOMStructure={false}
                      slots={{
                        textField: DatePickerTextField
                      }}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          variant: "outlined" as const,
                          error: !!errors.fechaNacimiento,
                          helperText: errors.fechaNacimiento || "Debe ser mayor de 18 años",
                          placeholder: "Seleccione su fecha de nacimiento",
                          InputProps: {
                            readOnly: true,
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon name="CalendarToday" sx={{ color: "#10b981" }} />
                              </InputAdornment>
                            ),
                          },
                        },
                      }}
                    />
                  </LocalizationProvider>

                  {/* Género */}
                  <Autocomplete
                    options={genders}
                    autoHighlight
                    getOptionLabel={(option: any) => option.label}
                    value={genders.find(gender => gender.value === profileData.genero) || null}
                    onChange={(_, newValue: any) => {
                      setProfileData(prev => ({ ...prev, genero: newValue?.value || "" }));
                      
                      // Limpiar error del campo
                      if (errors.genero) {
                        setErrors(prev => ({ ...prev, genero: undefined }));
                      }
                    }}
                    renderInput={(params) => (
                      <StyledTextField
                        {...params}
                        label="Género"
                        placeholder="Escribe para buscar..."
                        variant="outlined"
                        error={!!errors.genero}
                        helperText={errors.genero}
                        InputProps={{
                          ...params.InputProps,
                          startAdornment: (
                            <InputAdornment position="start">
                              <Icon name="Wc" sx={{ color: "#10b981" }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />
                </div>

                {/* Información de Facturación */}
                <Typography 
                  variant="h6" 
                  sx={{
                    ...MuiStyles.sectionTitle,
                    color: "#374151",
                  }}
                >
                  Información de Facturación
                </Typography>
                
                {/* Dirección de Facturación */}
                <div className={TailwindStyles.formGrid + " mb-8"}>
                  <div className="md:col-span-2">
                    <StyledTextField
                      fullWidth
                      label="Dirección de Facturación"
                      placeholder="Ingrese su dirección completa (calle, número, barrio, código postal)"
                      value={profileData.direccionFacturacion}
                      onChange={handleInputChange("direccionFacturacion")}
                      error={!!errors.direccionFacturacion}
                      helperText={errors.direccionFacturacion}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Icon name="Home" sx={{ color: "#10b981" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </div>
                </div>

                {/* Botones de Acción */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-gray-200">
                  <Button
                    variant="contained"
                    onClick={handleBackClick}
                    startIcon={<Icon name="ArrowBack" />}
                    sx={{
                      borderRadius: '12px',
                      padding: '12px 24px',
                      textTransform: 'none',
                      fontSize: '1.1rem',
                      fontWeight: '600',
                      background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 25px rgba(220, 38, 38, 0.4)',
                      },
                    }}
                    className="w-full sm:w-auto"
                  >
                    Volver
                  </Button>

                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    startIcon={
                      loading ? (
                        <CircularProgress size={20} sx={{ color: "white" }} />
                      ) : (
                        <Icon name="Save" />
                      )
                    }
                    sx={{
                      borderRadius: '12px',
                      padding: '12px 24px',
                      textTransform: 'none',
                      fontSize: '1.1rem',
                      fontWeight: '600',
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 25px rgba(16, 185, 129, 0.4)',
                      },
                      '&:disabled': {
                        background: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
                        transform: 'none',
                        boxShadow: 'none',
                      },
                    }}
                    className="w-full sm:w-auto"
                  >
                    {loading ? "Guardando..." : "Guardar Perfil"}
                  </Button>
                </div>
              </Box>
            </div>
          </div>
        </Fade>
      </Container>

      {/* Dialog de confirmación de salida */}
      <Dialog
        open={showExitDialog}
        onClose={handleExitCancel}
        PaperProps={{
          sx: {
            borderRadius: "16px",
            maxWidth: "400px",
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <div className="flex items-center gap-2">
            <Icon name="Alert" sx={{ color: "#f59e0b", fontSize: 28 }} />
            <span>¿Salir sin guardar?</span>
          </div>
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: "#64748b" }}>
            Si sales ahora, los cambios no se guardarán y serás redirigido al inicio de sesión. 
            ¿Estás seguro de que deseas continuar?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1, gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Button
            onClick={handleExitCancel}
            variant="outlined"
            sx={MuiStyles.secondaryButton}
            className="w-full sm:w-auto"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleExitConfirm}
            variant="contained"
            sx={{
              ...MuiStyles.dangerButton,
              backgroundColor: "#dc2626",
              color: "white",
              "&:hover": {
                backgroundColor: "#b91c1c",
              },
            }}
            className="w-full sm:w-auto"
          >
            Salir sin Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}