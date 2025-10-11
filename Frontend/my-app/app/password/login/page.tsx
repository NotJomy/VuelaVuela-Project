"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { object, string, type infer as zodInfer } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { Icon } from "../../../src/components";
import { apiService } from "../../../src/services/api";
import { useAuth } from "../../../src/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { cn, MuiStyles, combineMuiStyles, getTextFieldStyles, getTypographyStyles, getButtonStyles } from "../../../src/styles/tailwind-components";

// Schema de validación
const loginSchema = object({
  username: string().trim().min(1, "El usuario es requerido"),
  password: string().trim().min(1, "La contraseña es requerida"),
});

type LoginFormData = zodInfer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [showAlert, setShowAlert] = useState(false);
  const [hasCredentialsError, setHasCredentialsError] = useState(false);
  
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

  const handleBackToHome = () => {
    router.push('/');
  };

  const clearCredentialsError = () => {
    if (hasCredentialsError) {
      setHasCredentialsError(false);
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    setHasCredentialsError(false);
    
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
    <div className="flex min-h-screen w-full">
      {/* Panel izquierdo - Imagen */}
      <div 
        className="hidden md:flex flex-1 relative bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/imagenlogin.jpg)' }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/40"></div>
        
        {/* Contenido */}
        <div className="relative z-10 flex flex-col justify-center items-center text-white px-8">
          <div className="text-center max-w-lg">
            <Typography
              variant="h2"
              className="text-4xl lg:text-5xl font-bold mb-6 drop-shadow-lg"
            >
              Tu próxima aventura te espera
            </Typography>
            <Typography
              variant="h6"
              className="text-lg lg:text-xl opacity-90 drop-shadow-md leading-relaxed"
            >
              Descubre destinos increíbles y vive experiencias únicas con VuelaVuela
            </Typography>
          </div>
        </div>
      </div>

      {/* Panel derecho - Formulario */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-8 bg-slate-50">
        {/* Botón de regreso al home */}
        <button
          onClick={handleBackToHome}
          className={cn(
            "absolute top-4 right-4 p-2 rounded-full",
            "bg-blue-100 hover:bg-blue-200 text-blue-600",
            "transition-all duration-200 hover:scale-110",
            "flex items-center gap-2 text-sm font-medium"
          )}
        >
          <Icon name="Home" className="text-lg" />
          <span className="hidden sm:inline">Inicio</span>
        </button>

        {/* Logo y Header */}
        <div className="text-center mb-8 w-full max-w-md">
          {/* Logo visible en todas las pantallas */}
          <div className="flex justify-center mb-4">
            <img
              src="/vvicon.png"
              alt="VuelaVuela"
              className="h-10 sm:h-12 w-auto"
            />
          </div>
          
          {/* Título principal */}
          <Typography
            variant="h3"
            sx={getTypographyStyles('logoTitle')}
          >
            VUELAVUELA
          </Typography>
          
          <Typography
            variant="body1"
            sx={getTypographyStyles('subtitle')}
          >
            Inicia sesión para continuar
          </Typography>
        </div>

        {/* Formulario de Login */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full max-w-md space-y-4"
        >
          <TextField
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
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              register("username").onChange(e);
              if (hasCredentialsError) {
                setHasCredentialsError(false);
              }
            }}
            sx={getTextFieldStyles('base', hasCredentialsError, { mb: 2 })}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Icon name="Person" className="text-slate-600" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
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
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              register("password").onChange(e);
              if (hasCredentialsError) {
                setHasCredentialsError(false);
              }
            }}
            sx={getTextFieldStyles('base', hasCredentialsError)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Icon name="Lock" className="text-slate-600" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                    className="text-slate-600"
                  >
                    {showPassword ? <Icon name="VisibilityOff" /> : <Icon name="Visibility" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <div className="pt-4">
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={!isFormFilled || isLoading}
              className="mb-2"
              sx={getButtonStyles('primary')}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-transparent border-t-white rounded-full animate-spin" />
                  Iniciando sesión...
                </div>
              ) : (
                "Iniciar sesión"
              )}
            </Button>
          </div>

          <Button
            href="/password/forgot-password"
            variant="text"
            sx={getButtonStyles('text', { 
              display: 'block', 
              width: '100%', 
              textAlign: 'center',
              mb: 2,
              color: '#2563eb',
              fontWeight: 500,
              fontSize: '0.875rem'
            })}
          >
            ¿Olvidaste tu contraseña?
          </Button>

          <div className="text-center">
            <Typography variant="body2" className="text-slate-600 mb-1">
              ¿No tienes cuenta?
            </Typography>
            <Button
              href="/password/signup"
              variant="text"
              sx={getButtonStyles('text', { 
                display: 'block', 
                width: '100%', 
                textAlign: 'center',
                mb: 2,
                color: '#2563eb',
                fontWeight: 500,
                fontSize: '0.875rem'
              })}
            >
              Crear cuenta nueva
            </Button>
          </div>
        </form>
      </div>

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
          className="w-full"
        >
          {successMessage || errorMessage}
        </Alert>
      </Snackbar>
    </div>
  );
}
