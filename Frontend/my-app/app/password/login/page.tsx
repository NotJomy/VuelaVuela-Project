"use client";

import React, { useState } from "react";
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
import Fade from "@mui/material/Fade";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { styled } from "@mui/material/styles";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import { AuthLayout } from "../../../src/components";
import { apiService } from "../../../src/services/api";
import { useAuth } from "../../../src/contexts/AuthContext";
import { useRouter } from "next/navigation";

const loginSchema = object({
  username: string().min(1, "El usuario es requerido"),
  password: string().min(1, "La contraseña es requerida"),
});

type LoginFormData = zodInfer<typeof loginSchema>;

// Styled components for better visual appeal
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(5),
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
    background: "linear-gradient(90deg, #058ED0, #fbbf24, #058ED0)",
  },
}));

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
  
  const { login } = useAuth();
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
    
    try {
      console.log("🔐 Intentando login con:", data);
      
      const loginData = {
        usuario: data.username,
        contrasena: data.password,
      };

      const response = await apiService.loginCliente(loginData);
      
      if (response.success) {
        console.log("✅ Login exitoso:", response);
        
        // Guardar usuario en el contexto
        login(response.cliente);
        
        setSuccessMessage("¡Login exitoso! Redirigiendo...");
        setShowAlert(true);
        
        // Redirigir al home después de un breve delay
        setTimeout(() => {
          router.push('/');
        }, 1500);
      }
      
    } catch (error) {
      console.error('❌ Error de login:', error);
      
      let errorMsg = "Error al iniciar sesión. Intenta de nuevo.";
      
      if (error instanceof Error) {
        // Manejar mensajes específicos de error
        if (error.message.includes('Usuario o contraseña incorrectos')) {
          errorMsg = "Usuario o contraseña incorrectos. Verifica tus datos.";
        } else if (error.message.includes('no está registrado') || error.message.includes('no registrado')) {
          errorMsg = "Este usuario no está registrado. ¿Necesitas crear una cuenta?";
        } else if (error.message.includes('desactivada')) {
          errorMsg = "Tu cuenta ha sido desactivada. Contacta a soporte.";
        } else if (error.message.includes('Contraseña incorrecta')) {
          errorMsg = "La contraseña es incorrecta. Inténtalo de nuevo.";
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
    <AuthLayout currentPage="login">
      {/* Main Content */}
      <Container maxWidth="sm" sx={{ mt: 8, zIndex: 1 }}>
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
                  background: "linear-gradient(135deg, #058ED0 0%, #0369a1 100%)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 25px rgba(5, 142, 208, 0.3)",
                  animation: "pulse 2s ease-in-out infinite",
                }}
              >
                <FlightTakeoffIcon sx={{ fontSize: 40, color: "white" }} />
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
                Bienvenido de nuevo
              </Typography>
            </Box>

            {/* Login Form */}
            <Box
              component="form"
              onSubmit={handleSubmit(onSubmit)}
              sx={{
                width: "100%",
                maxWidth: 400,
                mx: "auto",
              }}
            >
              <StyledTextField
                fullWidth
                label="Usuario"
                variant="outlined"
                margin="normal"
                {...register("username")}
                error={!!errors.username}
                helperText={errors.username?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />

              <StyledTextField
                fullWidth
                label="Contraseña"
                type={showPassword ? "text" : "password"}
                variant="outlined"
                margin="normal"
                {...register("password")}
                error={!!errors.password}
                helperText={errors.password?.message}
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
                sx={{ mb: 3 }}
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

              <Typography
                variant="body2"
                sx={{
                  textAlign: "center",
                  color: "#64748b",
                  cursor: "pointer",
                  transition: "color 0.3s ease",
                  mb: 2,
                  "&:hover": {
                    color: "#058ED0",
                  },
                }}
              >
                ¿Olvidaste tu contraseña?
              </Typography>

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

              {/* Admin Panel Access */}
              <Box sx={{ textAlign: "center", mt: 3, pt: 2, borderTop: "1px solid rgba(100, 116, 139, 0.2)" }}>
                <Typography variant="body2" sx={{ color: "#64748b", mb: 1 }}>
                  Panel de Administración
                </Typography>
                <Box sx={{ display: "flex", gap: 1, justifyContent: "center", flexWrap: "wrap" }}>
                  <Button
                    href="/password/admin-signup"
                    variant="text"
                    sx={{
                      color: "#16a34a",
                      textTransform: "none",
                      fontWeight: "500",
                      fontSize: "0.85rem",
                      "&:hover": {
                        backgroundColor: "rgba(22, 163, 74, 0.05)",
                        textDecoration: "underline",
                      },
                    }}
                  >
                    Crear Admin
                  </Button>
                  <Button
                    href="/password/admin-delete"
                    variant="text"
                    sx={{
                      color: "#dc2626",
                      textTransform: "none",
                      fontWeight: "500",
                      fontSize: "0.85rem",
                      "&:hover": {
                        backgroundColor: "rgba(220, 38, 38, 0.05)",
                        textDecoration: "underline",
                      },
                    }}
                  >
                    Eliminar Admin
                  </Button>
                </Box>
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
