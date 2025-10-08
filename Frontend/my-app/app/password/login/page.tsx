"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { object, string, type infer as zodInfer } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { styled } from "@mui/material/styles";
import { Icon } from "../../../src/components";
import { apiService } from "../../../src/services/api";
import { useAuth } from "../../../src/contexts/AuthContext";
import { useRouter } from "next/navigation";

const loginSchema = object({
  username: string().trim().min(1, "El usuario es requerido"),
  password: string().trim().min(1, "La contraseña es requerida"),
});

type LoginFormData = zodInfer<typeof loginSchema>;

// Styled components for better visual appeal
const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(248, 250, 252, 0.8)",
    borderRadius: "12px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(248, 250, 252, 1)",
      transform: "translateY(-2px)",
      boxShadow: "0 4px 12px rgba(5, 142, 208, 0.2)",
    },
    "&.Mui-focused": {
      backgroundColor: "white",
      boxShadow: "0 6px 20px rgba(5, 142, 208, 0.25)",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#64748b",
    "&.Mui-focused": {
      color: "#058ED0",
    },
  },
}));

const AnimatedButton = styled(Button)(({ theme }) => ({
  borderRadius: "12px",
  padding: "12px 24px",
  textTransform: "none",
  fontSize: "1.1rem",
  fontWeight: "600",
  background: "linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)",
  transition: "all 0.3s ease",
  "&:hover": {
    background: "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
    transform: "translateY(-2px)",
    boxShadow: "0 8px 25px rgba(30, 58, 138, 0.4)",
  },
  "&:disabled": {
    background: "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)",
    transform: "none",
    boxShadow: "none",
  },
}));

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [showAlert, setShowAlert] = useState(false);
  const [hasCredentialsError, setHasCredentialsError] = useState(false);
  
  const { login, checkProfileCompletion } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    reValidateMode: "onBlur",
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    setHasCredentialsError(false); // Limpiar errores de credenciales al intentar login
    
    try {
      console.log("🔐 Intentando login con:", data);
      
      const loginData = {
        usuario: data.username,
        contrasena: data.password,
      };

      const response = await apiService.login(loginData);
      
      if (response.success) {
        console.log("✅ Login exitoso:", response);
        
        // Manejar diferentes tipos de respuesta según el usuario
        if (response.token && response.userType) {
          // Login de ROOT o ADMIN con token JWT
          console.log("🔑 Login con token JWT para:", response.userType);
          
          if (response.userType === 'admin' && response.admin) {
            // Para admin, pasar los datos completos del admin pero también guardar el token
            console.log("👨‍💼 Pasando datos completos del admin al contexto");
            // Primero guardar el token JWT manualmente
            localStorage.setItem('vuelavuela_token', response.token);
            localStorage.setItem('token', response.token);
            // Luego hacer login con los datos del admin
            await login(response.admin);
          } else {
            // Para root, pasar solo el token
            await login(response.token);
          }
        } else if (response.cliente) {
          // Login de CLIENTE con datos completos
          console.log("👤 Login de cliente con datos completos");
          await login(response.cliente);
        } else {
          console.warn("⚠️ Respuesta de login no reconocida:", response);
          throw new Error("Formato de respuesta de login no válido");
        }
        
        // 🔥 VERIFICAR SI EL ADMIN NECESITA COMPLETAR PERFIL (solo para admins)
        if (response.userType === 'admin' && response.admin) {
          console.log("🔍 Verificando datos temporales del admin...");
          
          // Verificar directamente los datos temporales desde la respuesta
          const admin = response.admin;
          const hasTemporaryData = 
            admin.nombre?.includes('ADMIN_') || 
            admin.apellido === 'TEMPORAL' ||
            admin.direccionFacturacion?.includes('TEMPORAL');

          console.log("📊 Verificación directa de datos temporales:", {
            nombre: admin.nombre,
            apellido: admin.apellido,
            direccion: admin.direccionFacturacion,
            tieneTemporales: hasTemporaryData
          });
          
          if (hasTemporaryData) {
            console.log("🚨 Admin con datos temporales detectado - redirigiendo a profile setup");
            setSuccessMessage("¡Login exitoso! Redirigiendo para completar perfil...");
            setShowAlert(true);
            
            setTimeout(() => {
              router.push('/profile/setup');
            }, 1500);
            return; // Salir temprano para evitar otras redirecciones
          } else {
            console.log("✅ Admin no tiene datos temporales, continuando flujo normal");
          }
        }
        
        setSuccessMessage("¡Login exitoso! Redirigiendo...");
        setShowAlert(true);
        
        setTimeout(() => {
          if (response.userType === 'root') {
            router.push('/panel-root');
          } else if (response.userType === 'admin') {
            router.push('/panel-admin');
          } else {
            router.push('/');
          }
        }, 1500);
      }
      
    } catch (error) {
      console.error('❌ Error de login:', error);
      
      let errorMsg = "Error al iniciar sesión. Intenta de nuevo.";
      
      if (error instanceof Error) {
        // Para cualquier error de autenticación, mostrar mensaje genérico y remarcar campos
        if (error.message.includes('Credenciales incorrectas') || 
            error.message.includes('incorrectos') || 
            error.message.includes('no existe') ||
            error.message.includes('incorrecta') ||
            error.message.includes('no está registrado') ||
            error.message.includes('desactivada')) {
          errorMsg = "Credenciales incorrectas";
          setHasCredentialsError(true); // Resaltar ambos campos
        } else if (error.message.includes('conexión') || error.message.includes('fetch') || error.message.includes('NetworkError')) {
          errorMsg = "Error de conexión. Verifica tu internet e intenta de nuevo.";
        } else if (error.message.includes('servidor')) {
          errorMsg = "Error del servidor. Intenta de nuevo en unos momentos.";
        } else {
          errorMsg = error.message;
        }
      }
      
      setErrorMessage(errorMsg);
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  };

  const username = watch("username");
  const password = watch("password");
  const isFormFilled = username?.trim().length > 0 && password?.trim().length > 0;

  return (
    <>
      <Box sx={{ 
        display: 'flex', 
        minHeight: '100vh',
        width: '100%'
      }}>
        {/* Panel izquierdo - Imagen */}
        <Box sx={{
          flex: 1,
          position: 'relative',
          backgroundImage: 'url(/imagenlogin.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'white',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.4)',
            zIndex: 1
          }
        }}>
          <Box sx={{ 
            position: 'relative', 
            zIndex: 2, 
            textAlign: 'center',
            px: 4 
          }}>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 'bold',
                mb: 3,
                fontSize: '3rem',
                textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
              }}
            >
              Tu próxima aventura te espera
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontSize: '1.2rem',
                opacity: 0.9,
                textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                maxWidth: 400,
                mx: 'auto',
                lineHeight: 1.6
              }}
            >
              Descubre destinos increíbles y vive experiencias únicas con VuelaVuela
            </Typography>
          </Box>
        </Box>

        {/* Panel derecho - Formulario */}
        <Box sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: { xs: 3, md: 6 },
          backgroundColor: '#f8fafc',
          minHeight: '100vh'
        }}>
          {/* Logo y Header */}
          <Box sx={{ 
            width: '100%', 
            maxWidth: 400, 
            textAlign: 'center', 
            mb: 4 
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3, gap: 2 }}>
              <Box
                component="img"
                src="/vvicon.png"
                alt="VuelaVuela"
                sx={{
                  height: 48,
                  width: 'auto',
                  maxWidth: 120,
                  // Ocultar en dispositivos móviles
                  display: { xs: "none", sm: "block" },
                }}
              />
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 'bold',
                  color: '#1e3a8a',
                  fontSize: { xs: '1.8rem', md: '2.2rem' },
                  fontFamily: '"Roboto", "Arial", sans-serif',
                  letterSpacing: '0.5px',
                  textShadow: '0 1px 2px rgba(30, 58, 138, 0.1)',
                }}
              >
                VUELAVUELA
              </Typography>
            </Box>
            <Typography
              variant="body1"
              sx={{
                color: '#64748b',
                fontSize: '1rem',
                mb: 1
              }}
            >
              Inicia sesión para continuar
            </Typography>
          </Box>

          {/* Formulario de Login */}
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{
              width: "100%",
              maxWidth: 400,
              minHeight: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 2,
              overflow: "visible",
            }}
          >
            <StyledTextField
              fullWidth
              label="Usuario"
              variant="outlined"
              margin="normal"
              {...register("username")}
              error={!!errors.username || hasCredentialsError}
              helperText={
                errors.username?.message || 
                (hasCredentialsError ? "Credenciales incorrectas" : "")
              }
              onChange={(e) => {
                // Llamar al onChange original de react-hook-form
                register("username").onChange(e);
                // Limpiar el error de credenciales cuando el usuario empiece a escribir
                if (hasCredentialsError) {
                  setHasCredentialsError(false);
                }
              }}
              sx={{
                ...(hasCredentialsError && {
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: '#dc2626 !important',
                      borderWidth: '2px',
                    },
                    '&:hover fieldset': {
                      borderColor: '#dc2626 !important',
                    },
                  },
                }),
                mb: 2
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Icon name="Person" sx={{ color: "#64748b" }} />
                  </InputAdornment>
                ),
              }}
            />

            <StyledTextField
              fullWidth
              label="Contraseña"
              type={showPassword ? "text" : "password"}
              variant="outlined"
              margin="normal"
              {...register("password")}
              error={!!errors.password || hasCredentialsError}
              helperText={
                errors.password?.message || 
                (hasCredentialsError ? "Credenciales incorrectas" : "")
              }
              onChange={(e) => {
                // Llamar al onChange original de react-hook-form
                register("password").onChange(e);
                // Limpiar el error de credenciales cuando el usuario empiece a escribir
                if (hasCredentialsError) {
                  setHasCredentialsError(false);
                }
              }}
              sx={{
                ...(hasCredentialsError && {
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: '#dc2626 !important',
                      borderWidth: '2px',
                    },
                    '&:hover fieldset': {
                      borderColor: '#dc2626 !important',
                    },
                  },
                }),
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Icon name="Lock" sx={{ color: "#64748b" }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      sx={{ color: "#64748b" }}
                    >
                      {showPassword ? <Icon name="VisibilityOff" /> : <Icon name="Visibility" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <AnimatedButton
              type="submit"
              fullWidth
              variant="contained"
              disabled={!isFormFilled || isLoading}
              sx={{
                mb: 2,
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
                  Iniciando sesión...
                </Box>
              ) : (
                "Iniciar sesión"
              )}
            </AnimatedButton>

            <Button
              href="/password/forgot-password"
              variant="text"
              sx={{
                display: "block",
                width: "100%",
                textAlign: "center",
                color: "#64748b",
                textTransform: "none",
                fontSize: "0.875rem",
                fontWeight: "400",
                transition: "color 0.3s ease",
                mb: 2,
                "&:hover": {
                  color: "#058ED0",
                  backgroundColor: "rgba(5, 142, 208, 0.05)",
                  textDecoration: "underline",
                },
              }}
            >
              ¿Olvidaste tu contraseña?
            </Button>

            <Box sx={{ textAlign: "center" }}>
              <Typography variant="body2" sx={{ color: "#64748b", mb: 1 }}>
                ¿No tienes cuenta?
              </Typography>
              <Button
                href="/password/signup"
                variant="text"
                sx={{
                  color: "#058ED0",
                  textTransform: "none",
                  fontWeight: "600",
                  fontSize: "0.9rem",
                  "&:hover": {
                    backgroundColor: "rgba(5, 142, 208, 0.05)",
                    textDecoration: "underline",
                  },
                }}
              >
                Crear cuenta nueva
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>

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
    </>
  );
}
