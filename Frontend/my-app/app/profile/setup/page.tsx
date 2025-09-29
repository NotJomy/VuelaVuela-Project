"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../src/contexts/AuthContext";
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
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    const checkProfileCompletion = async () => {
      if (!user || user.rol !== 'admin') {
        router.push("/password/login");
        return;
      }

      try {
        const response = await fetch(`http://localhost:3001/api/admin/${user.idadmin}/profile-completion`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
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

        setLoading(false);
      } catch (error) {
        console.error('Error verificando estado del perfil:', error);
        setErrorMessage('Error verificando el estado del perfil');
        setShowError(true);
        setLoading(false);
      }
    };

    checkProfileCompletion();
  }, [user, router]);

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
    
    setSaving(true);

    try {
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

      const response = await fetch(`http://localhost:3001/api/admin/${user?.idadmin}/complete-profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formDataToSend
      });

      if (response.ok) {
        const data = await response.json();
        setShowSuccess(true);
        setTimeout(() => {
          // Redirigir al perfil normal después del éxito
          router.push("/profile");
        }, 2000);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error completando el perfil');
      }
    } catch (error) {
      console.error('Error:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Error completando el perfil');
      setShowError(true);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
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
    <Box
      sx={{
        minHeight: "100vh",
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <GradientBackground>
        <Box />
      </GradientBackground>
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
                        <Icon name="AccountCircle" />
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
                        <Icon name="Person" />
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
                        <Icon name="Person" />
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
                        <Icon name="CalendarToday" />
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
                      <Icon name="Wc" />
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
                multiline
                rows={2}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="LocationOn" />
                    </InputAdornment>
                  ),
                }}
              />

              <Box sx={{ display: 'flex', gap: 2 }}>
                <HighlightedTextField
                  fullWidth
                  label="País"
                  value={formData.pais}
                  onChange={(e) => handleInputChange('pais', e.target.value)}
                  error={!!validationErrors.pais}
                  helperText={validationErrors.pais}
                  highlighted={false}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Public" />
                      </InputAdornment>
                    ),
                  }}
                />
                <HighlightedTextField
                  fullWidth
                  label="Estado/Provincia"
                  value={formData.estado}
                  onChange={(e) => handleInputChange('estado', e.target.value)}
                  highlighted={true}
                  helperText="Ingrese su estado o provincia real"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="LocationCity" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <HighlightedTextField
                fullWidth
                label="Ciudad"
                value={formData.ciudad}
                onChange={(e) => handleInputChange('ciudad', e.target.value)}
                highlighted={true}
                helperText="Ingrese su ciudad real"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="LocationOn" />
                    </InputAdornment>
                  ),
                }}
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
                    : user?.usuario?.charAt(0).toUpperCase()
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
                        <Icon name="Lock" />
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
                        <Icon name="Lock" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* Submit Button */}
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={saving}
                startIcon={saving ? <CircularProgress size={20} /> : <Icon name="CheckCircle" />}
                sx={{
                  background: "linear-gradient(45deg, #058ED0, #0369a1)",
                  color: "white",
                  fontWeight: "bold",
                  px: 4,
                  py: 1.5,
                  fontSize: "1rem",
                  "&:hover": {
                    background: "linear-gradient(45deg, #0369a1, #1e40af)",
                  },
                }}
              >
                {saving ? "Guardando..." : "Completar Perfil"}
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
    </Box>
  );
}