"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../src/contexts/AuthContext";
import {
  TextField,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { Icon } from "../../../src/components";
import { ProtectedRoute, RootRouteGuard } from "../../../src/components";
import { TailwindStyles, cn } from "../../../src/styles/tailwind-components";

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

interface AdminForm {
  email: string;
  username: string;
  password: string;
}

export default function CreateAdminPage() {
  const router = useRouter();
  const { user, isRoot, token, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [hasGeneralError, setHasGeneralError] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({ 
    strength: 'none', 
    score: 0, 
    message: '', 
    color: '#e5e7eb' 
  });

  const [formData, setFormData] = useState<AdminForm>({
    email: "",
    username: "",
    password: "",
  });

  const [conflictFields, setConflictFields] = useState({
    email: false,
    username: false
  });

  const [errors, setErrors] = useState({
    email: "",
    username: "",
    password: ""
  });

  // Verificar acceso de root
  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push("/password/login");
      return;
    }
    
    // Solo root tiene acceso
    if (!isRoot) {
      router.push("/");
      return;
    }
  }, [user, isRoot, authLoading, router]);

  // Auto-hide notifications
  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => setShowSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  useEffect(() => {
    if (hasGeneralError) {
      const timer = setTimeout(() => setHasGeneralError(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [hasGeneralError]);

  const validateForm = (): boolean => {
    const newErrors = {
      email: "",
      username: "",
      password: ""
    };

    // Validar email
    if (!formData.email) {
      newErrors.email = "El correo es requerido";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Formato de correo inválido";
    } else if (formData.email.length > 100) {
      newErrors.email = "El correo debe tener máximo 100 caracteres";
    }

    // Validar username
    if (!formData.username) {
      newErrors.username = "El usuario es requerido";
    } else if (formData.username.length < 3) {
      newErrors.username = "El usuario debe tener al menos 3 caracteres";
    } else if (formData.username.length > 50) {
      newErrors.username = "El usuario debe tener máximo 50 caracteres";
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = "El usuario solo puede contener letras, números y guiones bajos";
    }

    // Validar password
    if (!formData.password) {
      newErrors.password = "La contraseña es requerida";
    } else if (formData.password.length < 8) {
      newErrors.password = "La contraseña debe tener al menos 8 caracteres";
    } else if (formData.password.length > 128) {
      newErrors.password = "La contraseña debe tener máximo 128 caracteres";
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/.test(formData.password)) {
      newErrors.password = "La contraseña debe contener: 1 mayúscula, 1 minúscula, 1 número y 1 símbolo especial";
    }

    setErrors(newErrors);
    return !newErrors.email && !newErrors.username && !newErrors.password;
  };

  const handleInputChange = (field: keyof AdminForm) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.value;
    
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Limpiar errores de conflicto y general
    if (field === 'email' || field === 'username') {
      setConflictFields(prev => ({ ...prev, [field]: false }));
    }
    setHasGeneralError(false);

    // Validar fortaleza de contraseña
    if (field === 'password') {
      setPasswordStrength(validatePassword(value));
    }

    // Limpiar error del campo
    setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (!token) {
        throw new Error("No hay token de autenticación");
      }

      const registrationData = {
        usuario: formData.username,
        correo: formData.email,
        password: formData.password
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admins`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(registrationData)
      });

      const result = await response.json();

      if (response.ok) {
        setShowSuccess(true);
        setErrorMessage("¡Administrador creado exitosamente!");
        
        // Limpiar formulario
        setFormData({
          email: "",
          username: "",
          password: "",
        });
        setPasswordStrength({ strength: 'none', score: 0, message: '', color: '#e5e7eb' });
        
        // Redirigir después de mostrar mensaje
        setTimeout(() => {
          router.push('/panel-root');
        }, 2000);
      } else {
        // Manejar errores específicos
        if (response.status === 401) {
          throw new Error("Sesión expirada. Por favor, inicia sesión nuevamente.");
        }
        
        if (response.status === 403) {
          throw new Error("No tienes permisos para realizar esta acción.");
        }
        
        if (response.status === 409) {
          const conflicts = result.conflictingFields || {};
          setConflictFields({
            email: !!conflicts.email,
            username: !!conflicts.username
          });
          
          let errorMsg = 'Ya existe un usuario con ';
          const conflictMessages = [];
          if (conflicts.email) conflictMessages.push('este correo');
          if (conflicts.username) conflictMessages.push('este nombre de usuario');
          errorMsg += conflictMessages.join(' y ');
          
          throw new Error(errorMsg);
        }
        
        throw new Error(result.message || "Error al crear el administrador");
      }
    } catch (error) {
      console.error("Error:", error);
      setHasGeneralError(true);
      setErrorMessage(error instanceof Error ? error.message : "Error al crear el administrador");
    } finally {
      setLoading(false);
      // Limpiar conflictos después de un tiempo
      setTimeout(() => {
        setConflictFields({ email: false, username: false });
      }, 5000);
    }
  };

  const handleBack = () => {
    router.push("/panel-root");
  };

  if (authLoading) {
    return (
      <div className={TailwindStyles.loadingContainer}>
        <div className="text-center">
          <div className={cn(TailwindStyles.loadingSpinner, "h-12 w-12 mx-auto")}></div>
          <p className="mt-4 text-white">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  if (!user || !isRoot) {
    return null;
  }

  return (
    <ProtectedRoute allowedRoles={['root']}>
      <RootRouteGuard>
        <div 
          className={cn("mobile-scroll-container")}
          style={{
            background: "linear-gradient(135deg, #fecaca 0%, #fca5a5 25%, #f87171 50%, #ef4444 75%, #dc2626 100%)",
            minHeight: "100vh",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            position: "relative",
            overflow: "auto"
          }}
        >
          {/* Main Content Container */}
          <div className={TailwindStyles.mainContainer}>
            <div className={cn(TailwindStyles.glassPaper, TailwindStyles.fadeIn)}>
              {/* Header with Back Button */}
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={handleBack}
                  className="p-2 hover:bg-red-100 rounded-full transition-colors duration-200"
                >
                  <Icon name="ArrowBack" sx={{ color: "#dc2626" }} />
                </button>
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-red-700 mb-1">
                    Crear Administrador
                  </h1>
                  <p className="text-gray-600 text-sm">
                    Sistema de gestión de administradores - Panel ROOT
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Sección: Información del Administrador */}
                <div className={TailwindStyles.formSection}>
                  <h3 className="text-xl font-bold text-red-600 text-center mb-4">
                    <Icon name="PersonAdd" sx={{ mr: 1, verticalAlign: "middle", color: "#dc2626" }} />
                    Información del Administrador
                  </h3>
                  
                  <div className={TailwindStyles.formGrid}>
                    {/* Campo de Email */}
                    <TextField
                      fullWidth
                      label="Correo Electrónico"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange('email')}
                      error={!!errors.email || conflictFields.email || hasGeneralError}
                      helperText={
                        errors.email || 
                        (conflictFields.email ? "Este correo ya está registrado" : "") ||
                        (hasGeneralError ? errorMessage : "")
                      }
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '12px',
                          '& fieldset': {
                            borderRadius: '12px',
                          },
                        },
                        '& .MuiFormLabel-asterisk': {
                          display: 'none',
                        },
                        ...(conflictFields.email && {
                          '& .MuiOutlinedInput-root': {
                            backgroundColor: 'rgba(244, 67, 54, 0.04)',
                          },
                        }),
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Icon name="Email" sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />

                    {/* Campo de Usuario */}
                    <TextField
                      fullWidth
                      label="Nombre de Usuario"
                      value={formData.username}
                      onChange={handleInputChange('username')}
                      error={!!errors.username || conflictFields.username || hasGeneralError}
                      helperText={
                        errors.username || 
                        (conflictFields.username ? "Este nombre de usuario ya está en uso" : "") ||
                        (hasGeneralError && !errors.username && !conflictFields.username ? errorMessage : "")
                      }
                      placeholder="usuario123"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '12px',
                          '& fieldset': {
                            borderRadius: '12px',
                          },
                        },
                        '& .MuiFormLabel-asterisk': {
                          display: 'none',
                        },
                        ...(conflictFields.username && {
                          '& .MuiOutlinedInput-root': {
                            backgroundColor: 'rgba(244, 67, 54, 0.04)',
                          },
                        }),
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Icon name="Person" sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </div>

                  {/* Campo de Contraseña */}
                  <div className="mt-4">
                    <TextField
                      fullWidth
                      label="Contraseña"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleInputChange('password')}
                      error={!!errors.password || hasGeneralError}
                      helperText={
                        errors.password ||
                        (hasGeneralError && !errors.password ? errorMessage : "")
                      }
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '12px',
                          '& fieldset': {
                            borderRadius: '12px',
                          },
                        },
                        '& .MuiFormLabel-asterisk': {
                          display: 'none',
                        },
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
                            >
                              <Icon name={showPassword ? "VisibilityOff" : "Visibility"} />
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    
                    {/* Indicador de fortaleza de contraseña */}
                    {formData.password && (
                      <div className="mt-3">
                        <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full transition-all duration-300 rounded-full"
                            style={{
                              width: `${passwordStrength.score}%`,
                              backgroundColor: passwordStrength.color
                            }}
                          />
                        </div>
                        <p 
                          className="text-xs mt-1 font-medium"
                          style={{ color: passwordStrength.color }}
                        >
                          {passwordStrength.message}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Nota informativa */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <Icon name="Info" sx={{ color: "#3b82f6", fontSize: 20, mt: 0.2 }} />
                    <div>
                      <p className="text-sm text-blue-900 font-medium">
                        Nota importante
                      </p>
                      <p className="text-sm text-blue-700 mt-1">
                        El administrador deberá completar su perfil (nombres, apellidos, teléfono, etc.) al iniciar sesión por primera vez.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Botones de Acción */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={loading}
                    className={cn(
                      "flex-1 px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700",
                      "font-semibold rounded-xl transition-all duration-200",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className={cn(
                      "flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700",
                      "hover:from-red-700 hover:to-red-800",
                      "disabled:from-gray-400 disabled:to-gray-500",
                      "text-white font-semibold rounded-xl",
                      "shadow-lg hover:shadow-xl",
                      "transform hover:-translate-y-1 transition-all duration-200",
                      "disabled:transform-none disabled:cursor-not-allowed",
                      "flex items-center justify-center gap-2"
                    )}
                  >
                    {loading ? (
                      <>
                        <div className={cn(TailwindStyles.loadingSpinner, "h-5 w-5")}></div>
                        Creando...
                      </>
                    ) : (
                      <>
                        <Icon name="PersonAdd" sx={{ fontSize: 20 }} />
                        Crear Administrador
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Success Notification */}
          {showSuccess && (
            <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center animate-slide-in-right">
              <Icon name="CheckCircle" sx={{ mr: 1 }} />
              <span>{errorMessage || "¡Operación exitosa!"}</span>
              <button 
                onClick={() => setShowSuccess(false)}
                className={TailwindStyles.notificationCloseButton}
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </RootRouteGuard>
    </ProtectedRoute>
  );
}
