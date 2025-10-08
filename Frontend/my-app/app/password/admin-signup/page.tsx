"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { object, string, type infer as zodInfer } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { styled } from "@mui/material/styles";
import { Icon } from "../../../src/components";
import { ProtectedRoute, RootRouteGuard } from "../../../src/components";
import { useAuth } from "../../../src/contexts/AuthContext";
import LinearProgress from "@mui/material/LinearProgress";

// Función para validar fortaleza de contraseña según NIST
const validatePassword = (password: string) => {
  if (!password) return { strength: 'none', score: 0, message: '', color: '#e5e7eb' };
  
  const length = password.length;
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSymbols = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  if (length >= 1 && length <= 4) {
    return { 
      strength: 'very-weak', 
      score: 20, 
      message: 'Muy débil - Usa al menos 8 caracteres',
      color: '#ef4444'
    };
  } else if (length >= 4 && length <= 11) {
    const hasAllRequirements = hasLowercase && hasUppercase && hasNumbers && hasSymbols;
    if (hasAllRequirements) {
      return { 
        strength: 'good', 
        score: 70, 
        message: 'Buena - Cumple los requisitos básicos',
        color: '#FFD731'
      };
    } else {
      return { 
        strength: 'weak', 
        score: 40, 
        message: 'Débil - Falta mayúsculas, minúsculas, números o símbolos',
        color: '#f97316'
      };
    }
  } else if (length >= 12 && length <= 15) {
    const hasAllRequirements = hasLowercase && hasUppercase && hasNumbers && hasSymbols;
    if (hasAllRequirements) {
      return { 
        strength: 'strong', 
        score: 85, 
        message: 'Fuerte - Excelente longitud y complejidad',
        color: '#22c55e'
      };
    } else {
      return { 
        strength: 'decent', 
        score: 60, 
        message: 'Decente - Buena longitud, falta complejidad',
        color: '#eab308'
      };
    }
  } else if (length >= 16) {
    const hasAllRequirements = hasLowercase && hasUppercase && hasNumbers && hasSymbols;
    if (hasAllRequirements) {
      return { 
        strength: 'very-strong', 
        score: 100, 
        message: 'Muy fuerte - Cumple todos los requisitos',
        color: '#22c55e'
      };
    } else {
      return { 
        strength: 'decent', 
        score: 80, 
        message: 'Decente - Excelente longitud, falta complejidad',
        color: '#eab308'
      };
    }
  }
  
  return { strength: 'none', score: 0, message: '', color: '#e5e7eb' };
};

// Esquema de validación simplificado
const formSchema = object({
  email: string()
    .min(1, "El correo es requerido")
    .email("Formato de correo inválido")
    .max(100, "El correo debe tener máximo 100 caracteres"),
  username: string()
    .min(3, "El usuario debe tener al menos 3 caracteres")
    .max(50, "El usuario debe tener máximo 50 caracteres")
    .regex(/^[a-zA-Z0-9_]+$/, "El usuario solo puede contener letras, números y guiones bajos"),
  password: string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(128, "La contraseña debe tener máximo 128 caracteres")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/, 
           "La contraseña debe contener al menos: 1 mayúscula, 1 minúscula, 1 número y 1 símbolo especial")
});

type FormData = zodInfer<typeof formSchema>;

// Styled components
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: 24,
  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.8) 100%)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    background: 'linear-gradient(90deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
  },
}));

const PasswordStrengthBar = styled(Box)<{ strength: number; color: string }>(
  ({ strength, color }) => ({
    width: '100%',
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
    '&::after': {
      content: '""',
      display: 'block',
      width: `${strength}%`,
      height: '100%',
      backgroundColor: color,
      borderRadius: 2,
      transition: 'width 0.3s ease, background-color 0.3s ease',
    },
  })
);

export default function AdminSignup() {
  const router = useRouter();
  const { user, token, loading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({ strength: 'none', score: 0, message: '', color: '#e5e7eb' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
  const [isMounted, setIsMounted] = useState(false);
  
  // Estados para resaltar campos con conflictos
  const [conflictFields, setConflictFields] = useState({
    email: false,
    username: false
  });

  // Verificar si el componente está montado en el cliente
  useEffect(() => {
    setIsMounted(true);
    console.log("✅ Componente AdminSignup montado en el cliente");
    console.log("🔑 Auth state:", { user: !!user, token: !!token, loading });
  }, [user, token, loading]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      username: "",
      password: ""
    }
  });

  const clearConflictError = (field: 'email' | 'username') => {
    setConflictFields(prev => ({ ...prev, [field]: false }));
  };

  const onSubmit = async (values: FormData) => {
    try {
      setIsSubmitting(true);
      console.log("🔄 Iniciando registro de administrador con valores:", values);
      
      // Verificar token del contexto de autenticación
      console.log("🔑 Auth state en onSubmit:", { user: !!user, token: !!token, userRole: user?.rol });
      
      if (!token) {
        console.error("❌ No hay token en el contexto de autenticación");
        setSnackbar({
          open: true,
          message: 'Error de autenticación. Por favor, recarga la página e inicia sesión nuevamente.',
          severity: 'error'
        });
        return;
      }

      if (user?.rol !== 'root') {
        console.error("❌ Usuario no es root:", user?.rol);
        setSnackbar({
          open: true,
          message: 'Solo usuarios ROOT pueden crear administradores.',
          severity: 'error'
        });
        return;
      }
      
      // Prepare registration data
      const registrationData = {
        usuario: values.username,
        correo: values.email,
        password: values.password
      };

      console.log("📤 Datos preparados para envío:", registrationData);
      console.log("🌐 API URL:", process.env.NEXT_PUBLIC_API_URL);
      console.log("🔗 Full endpoint:", `${process.env.NEXT_PUBLIC_API_URL}/admins`);

      // Realizar el registro usando fetch directo para mejor control de errores
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admins`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(registrationData)
      });

      console.log("📡 Response status:", response.status);
      console.log("📡 Response headers:", response.headers);

      let result;
      const contentType = response.headers.get('content-type');
      console.log("📡 Content type:", contentType);

      if (contentType && contentType.includes('application/json')) {
        try {
          result = await response.json();
        } catch (parseError) {
          console.error("❌ Error parsing JSON response:", parseError);
          const textResponse = await response.text();
          console.error("❌ Raw response:", textResponse);
          throw new Error('Error al procesar la respuesta del servidor.');
        }
      } else {
        const textResponse = await response.text();
        console.error("❌ Server returned non-JSON response:", textResponse);
        throw new Error(`El servidor devolvió una respuesta inesperada (${response.status}). Verifica que el backend esté funcionando correctamente.`);
      }

      if (response.ok) {
        console.log("✅ Administrador registrado exitosamente");
        setSnackbar({
          open: true,
          message: '¡Administrador creado exitosamente! El nuevo administrador deberá completar su perfil al iniciar sesión.',
          severity: 'success'
        });
        
        // Limpiar formulario
        form.reset();
        
        // Redirigir después de mostrar mensaje
        setTimeout(() => {
          router.push('/panel-admin');
        }, 2000);
      } else {
        console.error("❌ Error del servidor:", result);
        
        // Manejar errores específicos de autenticación
        if (response.status === 401) {
          setSnackbar({
            open: true,
            message: 'Sesión expirada o token inválido. Por favor, inicia sesión nuevamente.',
            severity: 'error'
          });
          localStorage.removeItem('token');
          router.push('/password/login');
          return;
        }
        
        // Manejar errores de autorización
        if (response.status === 403) {
          setSnackbar({
            open: true,
            message: 'No tienes permisos para realizar esta acción. Solo usuarios ROOT pueden crear administradores.',
            severity: 'error'
          });
          return;
        }
        
        // Manejar errores específicos de conflicto
        if (response.status === 409) {
          const conflicts = result.conflictingFields || {};
          setConflictFields({
            email: !!conflicts.email,
            username: !!conflicts.username
          });
          
          let errorMessage = 'Ya existe un usuario con ';
          const conflictMessages = [];
          if (conflicts.email) conflictMessages.push('este correo');
          if (conflicts.username) conflictMessages.push('este nombre de usuario');
          errorMessage += conflictMessages.join(' y ');
          
          setSnackbar({
            open: true,
            message: errorMessage,
            severity: 'error'
          });
        } else {
          setSnackbar({
            open: true,
            message: result.message || 'Error al crear el administrador. Por favor, intenta de nuevo.',
            severity: 'error'
          });
        }
      }
    } catch (error) {
      console.error("💥 Error inesperado:", error);
      setSnackbar({
        open: true,
        message: 'Error de conexión. Por favor, verifica tu conexión a internet.',
        severity: 'error'
      });
    } finally {
      setIsSubmitting(false);
      // Limpiar conflictos después de un tiempo
      setTimeout(() => {
        setConflictFields({ email: false, username: false });
      }, 5000);
    }
  };

  // Mostrar loading mientras se autentica o monta el componente
  if (loading || !isMounted) {
    return (
      <ProtectedRoute allowedRoles={['root']}>
        <RootRouteGuard>
          <Container 
            maxWidth="sm" 
            sx={{ 
              minHeight: '100vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              py: 4,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
            }}
          >
            <Typography variant="h6" color="white">
              {loading ? 'Verificando autenticación...' : 'Cargando...'}
            </Typography>
          </Container>
        </RootRouteGuard>
      </ProtectedRoute>
    );
  }

  // Verificar que el usuario sea root antes de renderizar el formulario
  if (!user || user.rol !== 'root') {
    return (
      <ProtectedRoute allowedRoles={['root']}>
        <RootRouteGuard>
          <Container 
            maxWidth="sm" 
            sx={{ 
              minHeight: '100vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              py: 4,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
            }}
          >
            <Typography variant="h6" color="white">
              Acceso no autorizado. Solo usuarios ROOT pueden crear administradores.
            </Typography>
          </Container>
        </RootRouteGuard>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['root']}>
      <RootRouteGuard>
        <Container 
          maxWidth="sm" 
          sx={{ 
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            py: 4,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
          }}
        >
          <StyledPaper elevation={0}>
            {isSubmitting && (
              <LinearProgress 
                sx={{ 
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  zIndex: 1
                }} 
              />
            )}
            
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Typography
                variant="h4"
                component="h1"
                gutterBottom
                sx={{
                  fontWeight: 700,
                  background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  mb: 1
                }}
              >
                Crear Administrador
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Ingresa los datos básicos del nuevo administrador
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
                El administrador completará su perfil al iniciar sesión por primera vez
              </Typography>
            </Box>

            <Box component="form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
              {/* Campo de Email */}
              <TextField
                {...form.register("email")}
                fullWidth
                label="Correo Electrónico"
                type="email"
                margin="normal"
                error={!!form.formState.errors.email || conflictFields.email}
                helperText={
                  form.formState.errors.email?.message || 
                  (conflictFields.email ? "Este correo ya está registrado" : "")
                }
                onChange={(e) => {
                  form.setValue("email", e.target.value);
                  clearConflictError('email');
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                  ...(conflictFields.email && {
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'rgba(244, 67, 54, 0.04)',
                    },
                  }),
                }}
              />

              {/* Campo de Usuario */}
              <TextField
                {...form.register("username")}
                fullWidth
                label="Nombre de Usuario"
                margin="normal"
                error={!!form.formState.errors.username || conflictFields.username}
                helperText={
                  form.formState.errors.username?.message || 
                  (conflictFields.username ? "Este nombre de usuario ya está en uso" : "")
                }
                onChange={(e) => {
                  form.setValue("username", e.target.value);
                  clearConflictError('username');
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                  ...(conflictFields.username && {
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'rgba(244, 67, 54, 0.04)',
                    },
                  }),
                }}
              />

              {/* Campo de Contraseña */}
              <TextField
                {...form.register("password")}
                fullWidth
                label="Contraseña"
                type={showPassword ? "text" : "password"}
                margin="normal"
                error={!!form.formState.errors.password}
                helperText={form.formState.errors.password?.message}
                onChange={(e) => {
                  const value = e.target.value;
                  form.setValue("password", value);
                  setPasswordStrength(validatePassword(value));
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        <Icon name={showPassword ? "VisibilityOff" : "Visibility"} />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
              
              {/* Indicador de fortaleza de contraseña */}
              {form.watch("password") && (
                <Box sx={{ mt: 1 }}>
                  <PasswordStrengthBar 
                    strength={passwordStrength.score} 
                    color={passwordStrength.color}
                  />
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      color: passwordStrength.color, 
                      fontWeight: 500,
                      display: 'block',
                      mt: 0.5
                    }}
                  >
                    {passwordStrength.message}
                  </Typography>
                </Box>
              )}

              {/* Botón de envío */}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={isSubmitting}
                sx={{
                  mt: 3,
                  mb: 2,
                  py: 1.5,
                  borderRadius: 2,
                  background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '1rem',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #5a6fd8 30%, #6a4190 90%)',
                  },
                  '&:disabled': {
                    background: 'rgba(0, 0, 0, 0.12)',
                  },
                }}
              >
                {isSubmitting ? 'Creando Administrador...' : 'Crear Administrador'}
              </Button>

              {/* Botón de cancelar */}
              <Button
                fullWidth
                variant="outlined"
                onClick={() => router.push('/panel-admin')}
                disabled={isSubmitting}
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  borderColor: '#667eea',
                  color: '#667eea',
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': {
                    borderColor: '#5a6fd8',
                    backgroundColor: 'rgba(102, 126, 234, 0.04)',
                  },
                }}
              >
                Cancelar
              </Button>
            </Box>
          </StyledPaper>

          {/* Snackbar para mensajes */}
          <Snackbar
            open={snackbar.open}
            autoHideDuration={6000}
            onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          >
            <Alert
              onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
              severity={snackbar.severity}
              sx={{ width: '100%' }}
            >
              {snackbar.message}
            </Alert>
          </Snackbar>
        </Container>
      </RootRouteGuard>
    </ProtectedRoute>
  );
}