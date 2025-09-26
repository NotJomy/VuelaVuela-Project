"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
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
import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import LinearProgress from "@mui/material/LinearProgress";
import { styled } from "@mui/material/styles";
import { Icon } from "./";
import { apiService } from "../services/api";
import { email, object, string, type infer as zodInfer } from "zod";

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
        score: 70, 
        message: 'Buena longitud - Falta mayúsculas, minúsculas, números o símbolos',
        color: '#eab308'
      };
    }
  }
  
  return { strength: 'none', score: 0, message: '', color: '#e5e7eb' };
};

// Componente para mostrar la fortaleza de la contraseña
const PasswordStrengthIndicator = ({ password }: { password: string }) => {
  const { score, message, color } = validatePassword(password);
  
  if (!password) return null;
  
  return (
    <Box sx={{ mt: 1 }}>
      <LinearProgress
        variant="determinate"
        value={score}
        sx={{
          height: 8,
          borderRadius: 4,
          backgroundColor: '#f1f5f9',
          '& .MuiLinearProgress-bar': {
            backgroundColor: color,
            borderRadius: 4,
          },
        }}
      />
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          mt: 0.5,
          color: color,
          fontWeight: 500,
          fontSize: '0.75rem',
        }}
      >
        {message}
      </Typography>
    </Box>
  );
};

// Esquemas de validación para cada paso
const stepOneSchema = object({
  email: string().trim().email("Ingrese un email válido"),
});

const stepTwoSchema = object({
  code: string().trim().length(6, "El código debe tener 6 dígitos").regex(/^\d{6}$/, "Solo números"),
});

const stepThreeSchema = object({
  newPassword: string()
    .trim()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(64, "La contraseña no puede exceder 64 caracteres")
    .refine(
      (password) => /[a-z]/.test(password),
      { message: "Debe contener al menos una letra minúscula" }
    )
    .refine(
      (password) => /[A-Z]/.test(password),
      { message: "Debe contener al menos una letra mayúscula" }
    )
    .refine(
      (password) => /\d/.test(password),
      { message: "Debe contener al menos un número" }
    )
    .refine(
      (password) => /[!@#$%^&*(),.?":{}|<>]/.test(password),
      { message: "Debe contener al menos un símbolo (!@#$%^&*(),.?\":{}|<>)" }
    ),
  confirmPassword: string().trim(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

type StepOneFormData = zodInfer<typeof stepOneSchema>;
type StepTwoFormData = zodInfer<typeof stepTwoSchema>;
type StepThreeFormData = zodInfer<typeof stepThreeSchema>;

// Styled components
const MainContainer = styled(Box)({
  minHeight: "100vh",
  background: "linear-gradient(135deg, #5BC3EB 0%, #3B82F6 100%)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
});

const StyledPaper = styled(Paper)({
  width: "100%",
  maxWidth: "400px",
  padding: "40px",
  background: "white",
  borderRadius: "12px",
  boxShadow: "0 20px 60px rgba(0, 0, 0, 0.2)",
  textAlign: "center",
  position: "relative",
});

const ShieldIcon = styled(Box)({
  width: "80px",
  height: "80px",
  backgroundColor: "#dc2626",
  borderRadius: "16px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto 24px auto",
  boxShadow: "0 8px 20px rgba(220, 38, 38, 0.3)",
});

const StyledTextField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "#f8fafc",
    borderRadius: "8px",
    "& fieldset": {
      border: "1px solid #e2e8f0",
    },
    "&:hover fieldset": {
      border: "1px solid #cbd5e1",
    },
    "&.Mui-focused fieldset": {
      border: "2px solid #dc2626",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#64748b",
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#dc2626",
  },
});

const SendButton = styled(Button)({
  backgroundColor: "#f87171",
  color: "white",
  padding: "12px 40px",
  borderRadius: "25px",
  textTransform: "none",
  fontSize: "16px",
  fontWeight: "600",
  marginTop: "24px",
  "&:hover": {
    backgroundColor: "#ef4444",
  },
  "&:disabled": {
    backgroundColor: "#cbd5e1",
    color: "#94a3b8",
  },
});

const StepIndicator = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'completed',
})<{ active: boolean; completed: boolean }>(({ active, completed }) => ({
  width: 32,
  height: 32,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "14px",
  fontWeight: "600",
  backgroundColor: completed ? "#10b981" : active ? "#dc2626" : "#e5e7eb",
  color: active || completed ? "white" : "#6b7280",
  position: "relative",
  "&::after": {
    content: '""',
    position: "absolute",
    right: "-20px",
    top: "50%",
    transform: "translateY(-50%)",
    width: "16px",
    height: "2px",
    backgroundColor: "#e5e7eb",
    display: active || completed ? "none" : "block",
  },
  "&:last-child::after": {
    display: "none",
  },
}));

const BackButton = styled(Button)({
  color: "#64748b",
  textTransform: "none",
  fontSize: "14px",
  marginTop: "20px",
  "&:hover": {
    backgroundColor: "transparent",
    textDecoration: "underline",
  },
});

export default function PasswordRecoveryForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  // Formularios para cada paso
  const stepOneForm = useForm<StepOneFormData>({
    resolver: zodResolver(stepOneSchema),
    mode: "onChange",
  });

  const stepTwoForm = useForm<StepTwoFormData>({
    resolver: zodResolver(stepTwoSchema),
    mode: "onChange",
  });

  const stepThreeForm = useForm<StepThreeFormData>({
    resolver: zodResolver(stepThreeSchema),
    mode: "onChange",
  });

  const showError = (message: string) => {
    setErrorMessage(message);
    setSuccessMessage("");
    setShowAlert(true);
  };

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setErrorMessage("");
    setShowAlert(true);
  };

  // Paso 1: Solicitar código
  const onSubmitStepOne = async (data: StepOneFormData) => {
    setIsLoading(true);
    try {
      const response = await apiService.forgotPassword({ email: data.email });
      if (response.success) {
        setEmail(data.email);
        setCurrentStep(2);
        showSuccess("Se ha enviado un código de recuperación a tu email");
      }
    } catch (error) {
      showError(error instanceof Error ? error.message : "Error al enviar código");
    } finally {
      setIsLoading(false);
    }
  };

  // Paso 2: Verificar código
  const onSubmitStepTwo = async (data: StepTwoFormData) => {
    setIsLoading(true);
    try {
      const response = await apiService.verifyRecoveryCode({ 
        email, 
        code: data.code 
      });
      if (response.success) {
        setResetToken(response.resetToken || "");
        setCurrentStep(3);
        showSuccess("Código verificado correctamente");
      }
    } catch (error) {
      showError(error instanceof Error ? error.message : "Código inválido");
    } finally {
      setIsLoading(false);
    }
  };

  // Paso 3: Cambiar contraseña
  const onSubmitStepThree = async (data: StepThreeFormData) => {
    setIsLoading(true);
    try {
      const response = await apiService.resetPassword({
        email,
        code: stepTwoForm.getValues("code"),
        newPassword: data.newPassword,
        resetToken,
      });
      if (response.success) {
        showSuccess("¡Contraseña actualizada exitosamente!");
        setTimeout(() => {
          window.location.href = "/password/login";
        }, 2000);
      }
    } catch (error) {
      showError(error instanceof Error ? error.message : "Error al actualizar contraseña");
    } finally {
      setIsLoading(false);
    }
  };

  const getStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <Box component="form" onSubmit={stepOneForm.handleSubmit(onSubmitStepOne)}>
            <Typography variant="h5" sx={{ mb: 1, fontWeight: "700", color: "#1f2937" }}>
              Recuperar Contraseña
            </Typography>
            <Typography variant="body2" sx={{ mb: 4, color: "#6b7280" }}>
              Sigue los pasos para restablecer tu contraseña
            </Typography>
            
            <Typography variant="h6" sx={{ mb: 1, color: "#1f2937", textAlign: "left" }}>
              Ingresa tu correo
            </Typography>
            <Typography variant="body2" sx={{ mb: 3, color: "#6b7280", textAlign: "left" }}>
              Te enviaremos un código de verificación
            </Typography>
            
            <Box sx={{ textAlign: "left", mb: 2 }}>
              <Typography variant="body2" sx={{ color: "#374151", mb: 1 }}>
                Correo electrónico
              </Typography>
              <StyledTextField
                fullWidth
                placeholder="ejemplo@correo.com"
                type="email"
                variant="outlined"
                {...stepOneForm.register("email")}
                error={!!stepOneForm.formState.errors.email}
                helperText={stepOneForm.formState.errors.email?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Email" sx={{ color: "#9ca3af" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
            
            <SendButton
              type="submit"
              fullWidth
              variant="contained"
              disabled={!stepOneForm.formState.isValid || isLoading}
              startIcon={<Icon name="Send" />}
            >
              {isLoading ? "Enviando..." : "Enviar Código"}
            </SendButton>
          </Box>
        );

      case 2:
        return (
          <Box component="form" onSubmit={stepTwoForm.handleSubmit(onSubmitStepTwo)}>
            <Typography variant="h5" sx={{ mb: 1, fontWeight: "700", color: "#1f2937" }}>
              Verificar Código
            </Typography>
            <Typography variant="body2" sx={{ mb: 4, color: "#6b7280" }}>
              Ingresa el código de 6 dígitos enviado a tu correo
            </Typography>
            
            <Typography variant="body2" sx={{ mb: 3, color: "#6b7280" }}>
              Enviado a: {email}
            </Typography>
            
            <StyledTextField
              fullWidth
              label="Código de Verificación"
              variant="outlined"
              {...stepTwoForm.register("code")}
              error={!!stepTwoForm.formState.errors.code}
              helperText={stepTwoForm.formState.errors.code?.message}
              sx={{ mb: 3 }}
              inputProps={{
                maxLength: 6,
                style: { textAlign: "center", fontSize: "1.5rem", letterSpacing: "0.5rem" },
              }}
            />
            
            <SendButton
              type="submit"
              fullWidth
              variant="contained"
              disabled={!stepTwoForm.formState.isValid || isLoading}
            >
              {isLoading ? "Verificando..." : "Verificar Código"}
            </SendButton>
          </Box>
        );

      case 3:
        return (
          <Box component="form" onSubmit={stepThreeForm.handleSubmit(onSubmitStepThree)}>
            <Typography variant="h5" sx={{ mb: 1, fontWeight: "700", color: "#1f2937" }}>
              Nueva Contraseña
            </Typography>
            <Typography variant="body2" sx={{ mb: 4, color: "#6b7280" }}>
              Crea una nueva contraseña segura
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <StyledTextField
                fullWidth
                label="Nueva Contraseña"
                type={showPassword ? "text" : "password"}
                variant="outlined"
                {...stepThreeForm.register("newPassword")}
                error={!!stepThreeForm.formState.errors.newPassword}
                helperText={stepThreeForm.formState.errors.newPassword?.message}
                inputProps={{ maxLength: 64 }}
                placeholder="Mínimo 8 caracteres"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Lock" sx={{ color: "#9ca3af" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <Icon name="VisibilityOff" /> : <Icon name="Visibility" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 1 }}
              />
              <PasswordStrengthIndicator password={stepThreeForm.watch("newPassword") || ""} />
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  mt: 1,
                  color: '#64748b',
                  fontSize: '0.75rem',
                  lineHeight: 1.2,
                }}
              >
                Debe incluir: mayúsculas, minúsculas, números y símbolos (!@#$%^&*(),.?":{}|&lt;&gt;)
              </Typography>
              
              <StyledTextField
                fullWidth
                label="Confirmar Contraseña"
                type={showConfirmPassword ? "text" : "password"}
                variant="outlined"
                {...stepThreeForm.register("confirmPassword")}
                error={!!stepThreeForm.formState.errors.confirmPassword}
                helperText={stepThreeForm.formState.errors.confirmPassword?.message}
                sx={{ mt: 2 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Lock" sx={{ color: "#9ca3af" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                        {showConfirmPassword ? <Icon name="VisibilityOff" /> : <Icon name="Visibility" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
            
            <SendButton
              type="submit"
              fullWidth
              variant="contained"
              disabled={!stepThreeForm.formState.isValid || isLoading}
            >
              {isLoading ? "Actualizando..." : "Actualizar Contraseña"}
            </SendButton>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <MainContainer>
      <Fade in timeout={1000}>
        <StyledPaper elevation={0}>
          {/* Shield Icon */}
          <ShieldIcon>
            <Icon name="Security" sx={{ fontSize: 40, color: "white" }} />
          </ShieldIcon>

          {/* Step Indicators */}
          <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", mb: 4, gap: 1 }}>
            {[1, 2, 3].map((step) => (
              <StepIndicator
                key={step}
                active={currentStep === step}
                completed={currentStep > step}
              >
                {step}
              </StepIndicator>
            ))}
          </Box>

          {/* Step Content */}
          {getStepContent()}

          {/* Back to Login */}
          <BackButton
            onClick={() => (window.location.href = "/password/login")}
          >
            ← Volver al login
          </BackButton>

          {/* Help Link */}
          <Box sx={{ 
            textAlign: "center",
            mt: 2,
            pt: 2,
            borderTop: "1px solid #e5e7eb"
          }}>
            <Typography variant="body2" sx={{ color: "#6b7280" }}>
              ¿Necesitas <Typography component="span" sx={{ textDecoration: "underline", cursor: "pointer", color: "#dc2626" }}>ayuda?</Typography>{" "}
              <Typography component="span" sx={{ textDecoration: "underline", cursor: "pointer", fontWeight: "600", color: "#dc2626" }}>Contacta soporte</Typography>
            </Typography>
          </Box>
        </StyledPaper>
      </Fade>

      {/* Alert Snackbar */}
      <Snackbar
        open={showAlert}
        autoHideDuration={6000}
        onClose={() => setShowAlert(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setShowAlert(false)}
          severity={successMessage ? "success" : "error"}
          sx={{ width: "100%" }}
        >
          {successMessage || errorMessage}
        </Alert>
      </Snackbar>

      
    </MainContainer>
  );
}