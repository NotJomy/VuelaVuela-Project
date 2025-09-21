"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { object, string, type infer as zodInfer } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Country, State, City } from "country-state-city";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Autocomplete from "@mui/material/Autocomplete";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Fade from "@mui/material/Fade";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { styled } from "@mui/material/styles";
import PersonIcon from "@mui/icons-material/Person";
import BadgeIcon from "@mui/icons-material/Badge";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PublicIcon from "@mui/icons-material/Public";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import WcIcon from "@mui/icons-material/Wc";
import HomeIcon from "@mui/icons-material/Home";
import EmailIcon from "@mui/icons-material/Email";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import Avatar from "@mui/material/Avatar";
import { AuthLayout, ProtectedRoute } from "../../../src/components";
import { apiService, type RegistrationData } from "../../../src/services/api";

// Test de conectividad - solo para desarrollo
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  (window as any).testConnection = async () => {
    try {
      const response = await fetch('http://localhost:4000/api');
      console.log('✅ Backend conectado:', response.status);
      const data = await response.json();
      console.log('📋 Respuesta:', data);
    } catch (error) {
      console.error('❌ Backend no conectado:', error);
    }
  };
}

const today = new Date();
const maxDate = today.toISOString().split('T')[0];
const minDate = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate()).toISOString().split('T')[0];

const formSchema = object({
  profileImage: string().optional(),
  firstName: string().min(2, "Ingrese sus nombres"),
  lastName: string().min(2, "Ingrese sus apellidos"),
  cedula: string()
    .min(6, "La cédula debe tener al menos 6 dígitos")
    .regex(/^\d+$/, "La cédula solo puede contener números"),
  birthDate: string().refine(
    (val: string) => {
      if (!val) return false;
      const date = new Date(val);
      return date <= today && date >= new Date(minDate);
    },
    {
      message: `Ingrese una fecha de nacimiento válida`
    }
  ),
  birthCountry: string().min(2, "Seleccione su país de nacimiento"),
  birthState: string().min(1, "Seleccione su estado de nacimiento"),
  birthCity: string().min(1, "Seleccione su ciudad de nacimiento"),
  gender: string().min(1, "Seleccione su género"),
  address: string().min(2, "Ingrese su dirección de facturación"),
  email: string().email("Ingrese un email válido"),
  username: string().min(2, "Ingrese un nombre de usuario"),
  password: string().min(6, "Ingrese una contraseña de al menos 6 caracteres"),
});

type FormSchema = zodInfer<typeof formSchema>;

// Styled components for better visual appeal
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  background: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  position: "relative",
  overflow: "hidden",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "4px",
    background: "linear-gradient(90deg, #dc2626, #b91c1c, #dc2626)",
  },
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(248, 250, 252, 0.8)",
    borderRadius: "12px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(248, 250, 252, 1)",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(5, 142, 208, 0.15)",
    },
    "&.Mui-focused": {
      backgroundColor: "white",
      boxShadow: "0 6px 20px rgba(5, 142, 208, 0.25)",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#64748b",
    "&.Mui-focused": {
      color: "#dc2626",
    },
  },
}));

const AnimatedButton = styled(Button)(({ theme }) => ({
  borderRadius: "12px",
  padding: "12px 32px",
  textTransform: "none",
  fontSize: "1.1rem",
  fontWeight: "600",
  background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
  transition: "all 0.3s ease",
  "&:hover": {
    background: "linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)",
    transform: "translateY(-2px)",
    boxShadow: "0 8px 25px rgba(220, 38, 38, 0.4)",
  },
  "&:disabled": {
    background: "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)",
    transform: "none",
    boxShadow: "none",
  },
}));

export default function AdminSignupForm() {
  return (
    <ProtectedRoute allowedRoles={['root']}>
      <AdminSignupContent />
    </ProtectedRoute>
  );
}

function AdminSignupContent() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [showAlert, setShowAlert] = useState(false);
  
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

  // Función para permitir solo números en el campo de cédula
  const handleCedulaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    // Solo permitir números
    const numericValue = value.replace(/\D/g, '');
    form.setValue("cedula", numericValue);
  };

  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      profileImage: "",
      firstName: "",
      lastName: "",
      cedula: "",
      birthDate: "",
      birthCountry: "",
      birthState: "",
      birthCity: "",
      gender: "",
      address: "",
      email: "",
      username: "",
      password: "",
    },
    mode: "onChange",
    reValidateMode: "onBlur"
  });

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
      form.setValue("birthState", "");
      form.setValue("birthCity", "");
    } else {
      setStates([]);
      setCities([]);
      setSelectedState(null);
    }
  }, [selectedCountry, form]);

  // Actualizar ciudades cuando cambia el estado
  useEffect(() => {
    if (selectedState && selectedCountry) {
      const stateCities = City.getCitiesOfState(selectedCountry.isoCode, selectedState.isoCode);
      setCities(stateCities);
      form.setValue("birthCity", "");
    } else {
      setCities([]);
    }
  }, [selectedState, selectedCountry, form]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setErrorMessage("La imagen debe ser menor a 5MB");
        setShowAlert(true);
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        setErrorMessage("Por favor seleccione un archivo de imagen válido");
        setShowAlert(true);
        return;
      }

      // Store the file for upload
      setProfileImageFile(file);

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setProfileImage(result);
        form.setValue("profileImage", result);
      };
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(values: FormSchema) {
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    
    try {
      console.log("🔄 Iniciando registro con valores:", values);
      
      // Prepare registration data
      const registrationData: RegistrationData = {
        cedula: parseInt(values.cedula, 10),
        username: values.username,
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        birthDate: values.birthDate,
        gender: values.gender,
        birthCountry: values.birthCountry,
        birthState: values.birthState,
        birthCity: values.birthCity,
        address: values.address,
        profileImage: values.profileImage
      };

      console.log("📤 Datos preparados para envío:", registrationData);
      console.log("🖼️ Archivo de imagen:", profileImageFile);

      // Call the API to register client
      const result = await apiService.registerClient(
        registrationData, 
        profileImageFile || undefined
      );

      console.log("✅ Respuesta del servidor:", result);

      if (result.success) {
        setSuccessMessage("¡Registro completado exitosamente! Tu cuenta ha sido creada.");
        setShowAlert(true);
        
        // Reset form after successful registration
        form.reset();
        setProfileImage(null);
        setProfileImageFile(null);
        
        // Optionally redirect to login page after a delay
        setTimeout(() => {
          window.location.href = "/password/login";
        }, 3000);
      }
      
    } catch (error) {
      console.error('❌ Error de registro:', error);
      setErrorMessage(
        error instanceof Error 
          ? error.message 
          : "Ocurrió un error durante el registro. Por favor, inténtelo de nuevo."
      );
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  }

  const isFormFilled = [
    form.watch("firstName"),
    form.watch("lastName"),
    form.watch("cedula"),
    form.watch("birthDate"),
    form.watch("birthCountry"),
    form.watch("birthState"),
    form.watch("birthCity"),
    form.watch("gender"), 
    form.watch("address"),
    form.watch("email"),
    form.watch("username"),
    form.watch("password")
  ].every((v) => v?.trim && v.trim().length > 0);

  return (
    <AuthLayout currentPage="signup">
      {/* Main Content */}
      <Container maxWidth="lg" sx={{ mt: 8, zIndex: 1 }}>
        <Fade in timeout={1500}>
          <StyledPaper elevation={0}>
            {/* Logo Section */}
            <Box
              sx={{
                mb: 4,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 25px rgba(5, 142, 208, 0.3)",
                  animation: "pulse 2s ease-in-out infinite",
                }}
              >
                <AdminPanelSettingsIcon sx={{ fontSize: 40, color: "white" }} />
              </Box>
              <Typography
                variant="h4"
                sx={{
                  color: "#1f2937",
                  fontWeight: "bold",
                  letterSpacing: "0.05em",
                  textAlign: "center",
                  background: "linear-gradient(135deg, #1f2937 0%, #374151 100%)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                VUELAVUELA
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: "#64748b",
                  textAlign: "center",
                  fontSize: "1.1rem",
                }}
              >
                Crea tu cuenta y comienza a volar
              </Typography>
            </Box>

            {/* Profile Image Upload */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                mb: 4,
                gap: 2,
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: "#374151",
                  fontWeight: "600",
                  mb: 1,
                }}
              >
                Foto de Perfil
              </Typography>
              <Box
                sx={{
                  position: "relative",
                  display: "inline-block",
                }}
              >
                <Avatar
                  src={profileImage || undefined}
                  sx={{
                    width: 120,
                    height: 120,
                    border: "4px solid #e5e7eb",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      boxShadow: "0 6px 20px rgba(220, 38, 38, 0.25)",
                      borderColor: "#dc2626",
                    },
                  }}
                >
                  <PhotoCameraIcon sx={{ fontSize: 40, color: "#9ca3af" }} />
                </Avatar>
                <input
                  accept="image/*"
                  style={{ display: "none" }}
                  id="profile-image-upload"
                  type="file"
                  onChange={handleImageUpload}
                />
                <label htmlFor="profile-image-upload">
                  <IconButton
                    component="span"
                    sx={{
                      position: "absolute",
                      bottom: -5,
                      right: -5,
                      backgroundColor: "#dc2626",
                      color: "white",
                      width: 40,
                      height: 40,
                      boxShadow: "0 2px 8px rgba(220, 38, 38, 0.4)",
                      "&:hover": {
                        backgroundColor: "#b91c1c",
                        transform: "scale(1.1)",
                      },
                    }}
                  >
                    <PhotoCameraIcon sx={{ fontSize: 20 }} />
                  </IconButton>
                </label>
              </Box>
              <Typography
                variant="body2"
                sx={{
                  color: "#64748b",
                  textAlign: "center",
                  fontSize: "0.9rem",
                }}
              >
                Haz clic en el ícono para subir una foto (máx. 5MB)
              </Typography>
            </Box>

            {/* Registration Form */}
            <Box
              component="form"
              onSubmit={form.handleSubmit(onSubmit)}
              sx={{
                width: "100%",
                maxWidth: 800,
                mx: "auto",
              }}
            >
              {/* Sección 1: Información de Nacimiento */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" align="center" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold"}}>
                  Información de Nacimiento
                </Typography>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, sm: 4 }} component="div">
                    <Autocomplete
                      options={countries}
                      autoHighlight
                      getOptionLabel={(option) => option.name}
                      value={selectedCountry}
                      onChange={(_, newValue) => {
                        setSelectedCountry(newValue);
                        form.setValue("birthCountry", newValue?.name || "");
                      }}
                      renderInput={(params) => (
                        <StyledTextField
                          {...params}
                          label="País de nacimiento"
                          placeholder="Escribe para buscar..."
                          variant="outlined"
                          error={!!form.formState.errors.birthCountry}
                          helperText={form.formState.errors.birthCountry?.message}
                          InputProps={{
                            ...params.InputProps,
                            startAdornment: (
                              <InputAdornment position="start">
                                <PublicIcon sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4 }} component="div">
                    <Autocomplete
                      options={states}
                      autoHighlight
                      getOptionLabel={(option) => option.name}
                      value={selectedState}
                      onChange={(_, newValue) => {
                        setSelectedState(newValue);
                        form.setValue("birthState", newValue?.name || "");
                      }}
                      disabled={!selectedCountry}
                      renderInput={(params) => (
                        <StyledTextField
                          {...params}
                          label="Estado/Provincia"
                          placeholder="Selecciona el país primero"
                          variant="outlined"
                          error={!!form.formState.errors.birthState}
                          helperText={form.formState.errors.birthState?.message}
                          InputProps={{
                            ...params.InputProps,
                            startAdornment: (
                              <InputAdornment position="start">
                                <LocationOnIcon sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4 }} component="div">
                    <Autocomplete
                      options={cities}
                      autoHighlight
                      getOptionLabel={(option) => option.name}
                      value={cities.find(city => city.name === form.watch("birthCity")) || null}
                      onChange={(_, newValue) => {
                        form.setValue("birthCity", newValue?.name || "");
                      }}
                      disabled={!selectedState}
                      renderInput={(params) => (
                        <StyledTextField
                          {...params}
                          label="Ciudad"
                          placeholder="Selecciona el estado primero"
                          variant="outlined"
                          error={!!form.formState.errors.birthCity}
                          helperText={form.formState.errors.birthCity?.message}
                          InputProps={{
                            ...params.InputProps,
                            startAdornment: (
                              <InputAdornment position="start">
                                <LocationCityIcon sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Box>

              {/* Sección 2: Dirección de Facturación */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" align="center" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
                  Dirección de Facturación
                </Typography>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12 }} component="div">
                    <StyledTextField
                      fullWidth
                      label="Dirección de Facturación"
                      variant="outlined"
                      {...form.register("address")}
                      error={!!form.formState.errors.address}
                      helperText={form.formState.errors.address?.message}
                      placeholder="Calle, número, sector, referencias..."
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <HomeIcon sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                </Grid>
              </Box>

              {/* Sección 3: Datos Personales - Grupo 1 */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" align="center" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
                  Datos Personales
                </Typography>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, sm: 6 }} component="div">
                    <StyledTextField
                      fullWidth
                      label="Cédula"
                      variant="outlined"
                      value={form.watch("cedula") || ""}
                      onChange={handleCedulaChange}
                      error={!!form.formState.errors.cedula}
                      helperText={form.formState.errors.cedula?.message}
                      placeholder="Solo números"
                      inputProps={{
                        inputMode: 'numeric',
                        pattern: '[0-9]*'
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <BadgeIcon sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }} component="div">
                    <StyledTextField 
                      fullWidth
                      label="Nombres"
                      variant="outlined"
                      {...form.register("firstName")}
                      error={!!form.formState.errors.firstName}
                      helperText={form.formState.errors.firstName?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }} component="div">
                    <StyledTextField
                      fullWidth
                      label="Apellidos"
                      variant="outlined"
                      {...form.register("lastName")}
                      error={!!form.formState.errors.lastName}
                      helperText={form.formState.errors.lastName?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }} component="div">
                    <StyledTextField
                      fullWidth
                      label="Fecha de Nacimiento"
                      type="date"
                      variant="outlined"
                      {...form.register("birthDate")}
                      error={!!form.formState.errors.birthDate}
                      helperText={form.formState.errors.birthDate?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <CalendarTodayIcon sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }} component="div">
                    <StyledTextField
                      fullWidth
                      label="Género"
                      select
                      variant="outlined"
                      value={form.watch("gender") || ""}
                      onChange={(e) => form.setValue("gender", e.target.value)}
                      error={!!form.formState.errors.gender}
                      helperText={form.formState.errors.gender?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <WcIcon sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    >
                      <MenuItem value="">Seleccione...</MenuItem>
                      <MenuItem value="Masculino">Masculino</MenuItem>
                      <MenuItem value="Femenino">Femenino</MenuItem>
                      <MenuItem value="Otro">Otro</MenuItem>
                    </StyledTextField>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }} component="div">
                    <StyledTextField
                      fullWidth
                      label="Correo Electrónico"
                      type="email"
                      variant="outlined"
                      {...form.register("email")}
                      error={!!form.formState.errors.email}
                      helperText={form.formState.errors.email?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                </Grid>
              </Box>

              {/* Sección 4: Datos de Acceso */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" align="center" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
                  Datos de Acceso
                </Typography>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, sm: 6 }} component="div">
                    <StyledTextField
                      fullWidth
                      label="Usuario"
                      variant="outlined"
                      {...form.register("username")}
                      error={!!form.formState.errors.username}
                      helperText={form.formState.errors.username?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AccountCircleIcon sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }} component="div">
                    <StyledTextField
                      fullWidth
                      label="Contraseña"
                      type={showPassword ? "text" : "password"}
                      variant="outlined"
                      {...form.register("password")}
                      error={!!form.formState.errors.password}
                      helperText={form.formState.errors.password?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockIcon sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                              sx={{ color: "#64748b" }}
                            >
                              {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                </Grid>
              </Box>

              {/* Botón de envío */}
              <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                <AnimatedButton
                  type="submit"
                  variant="contained"
                  disabled={!isFormFilled || isLoading}
                  sx={{
                    px: 6,
                    py: 1.5,
                  }}
                >
                  {isLoading ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box
                        sx={{
                          width: 20,
                          height: 20,
                          border: "2px solid transparent",
                          borderTop: "2px solid white",
                          borderRadius: "50%",
                          animation: "spin 1s linear infinite",
                        }}
                      />
                      Registrando...
                    </Box>
                  ) : (
                    "Crear Cuenta"
                  )}
                </AnimatedButton>
              </Box>
            </Box>
          </StyledPaper>
        </Fade>
      </Container>

      {/* Success/Error Snackbar */}
      <Snackbar
        open={showAlert}
        autoHideDuration={6000}
        onClose={() => setShowAlert(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShowAlert(false)}
          severity={successMessage ? 'success' : 'error'}
          sx={{ width: '100%' }}
        >
          {successMessage || errorMessage}
        </Alert>
      </Snackbar>
    </AuthLayout>
  );
}

