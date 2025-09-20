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
import { styled } from "@mui/material/styles";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import SecurityIcon from "@mui/icons-material/Security";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import SendIcon from "@mui/icons-material/Send";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import { AuthLayout } from "./";
import { apiService } from "../services/api";
import { email, object, string, type infer as zodInfer } from "zod";

// Esquemas de validación para cada paso
const stepOneSchema = object({
  email: email("Ingrese un email válido"),
});

const stepTwoSchema = object({
  code: string().length(6, "El código debe tener 6 dígitos").regex(/^\d{6}$/, "Solo números"),
});

const stepThreeSchema = object({
  newPassword: string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  confirmPassword: string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

type StepOneFormData = zodInfer<typeof stepOneSchema>;
type StepTwoFormData = zodInfer<typeof stepTwoSchema>;
type StepThreeFormData = zodInfer<typeof stepThreeSchema>;

// Styled components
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
    background: "linear-gradient(90deg, #dc2626, #fbbf24, #dc2626)",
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
      boxShadow: "0 4px 12px rgba(220, 38, 38, 0.15)",
    },
    "&.Mui-focused": {
      backgroundColor: "white",
      boxShadow: "0 6px 20px rgba(220, 38, 38, 0.25)",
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

const StepIndicator = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'completed',
})<{ active: boolean; completed: boolean }>(({ theme, active, completed }) => ({
  width: 40,
  height: 40,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: "600",
  transition: "all 0.3s ease",
  backgroundColor: completed ? "#10b981" : active ? "#dc2626" : "#e5e7eb",
  color: active || completed ? "white" : "#6b7280",
  boxShadow: active || completed ? "0 4px 12px rgba(220, 38, 38, 0.4)" : "none",
}));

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
            <Typography variant="h6" sx={{ mb: 3, textAlign: "center", color: "#374151" }}>
              Ingresa tu correo electrónico
            </Typography>
            <StyledTextField
              fullWidth
              label="Correo Electrónico"
              type="email"
              variant="outlined"
              {...stepOneForm.register("email")}
              error={!!stepOneForm.formState.errors.email}
              helperText={stepOneForm.formState.errors.email?.message}
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{ color: "#64748b" }} />
                  </InputAdornment>
                ),
              }}
            />
            <AnimatedButton
              type="submit"
              fullWidth
              variant="contained"
              disabled={!stepOneForm.formState.isValid || isLoading}
              startIcon={<SendIcon />}
            >
              {isLoading ? "Enviando..." : "Enviar Código"}
            </AnimatedButton>
          </Box>
        );

      case 2:
        return (
          <Box component="form" onSubmit={stepTwoForm.handleSubmit(onSubmitStepTwo)}>
            <Typography variant="h6" sx={{ mb: 2, textAlign: "center", color: "#374151" }}>
              Ingresa el código de 6 dígitos
            </Typography>
            <Typography variant="body2" sx={{ mb: 3, textAlign: "center", color: "#64748b" }}>
              Enviado a: {email}
            </Typography>
            <StyledTextField
              fullWidth
              label="Código de Seguridad"
              variant="outlined"
              {...stepTwoForm.register("code")}
              error={!!stepTwoForm.formState.errors.code}
              helperText={stepTwoForm.formState.errors.code?.message}
              sx={{ mb: 3 }}
              inputProps={{
                maxLength: 6,
                style: { textAlign: "center", fontSize: "1.5rem", letterSpacing: "0.5rem" },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SecurityIcon sx={{ color: "#64748b" }} />
                  </InputAdornment>
                ),
              }}
            />
            <AnimatedButton
              type="submit"
              fullWidth
              variant="contained"
              disabled={!stepTwoForm.formState.isValid || isLoading}
              startIcon={<VerifiedUserIcon />}
            >
              {isLoading ? "Verificando..." : "Verificar Código"}
            </AnimatedButton>
          </Box>
        );

      case 3:
        return (
          <Box component="form" onSubmit={stepThreeForm.handleSubmit(onSubmitStepThree)}>
            <Typography variant="h6" sx={{ mb: 3, textAlign: "center", color: "#374151" }}>
              Crear nueva contraseña
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <StyledTextField
                  fullWidth
                  label="Nueva Contraseña"
                  type={showPassword ? "text" : "password"}
                  variant="outlined"
                  {...stepThreeForm.register("newPassword")}
                  error={!!stepThreeForm.formState.errors.newPassword}
                  helperText={stepThreeForm.formState.errors.newPassword?.message}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)}>
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <StyledTextField
                  fullWidth
                  label="Confirmar Contraseña"
                  type={showConfirmPassword ? "text" : "password"}
                  variant="outlined"
                  {...stepThreeForm.register("confirmPassword")}
                  error={!!stepThreeForm.formState.errors.confirmPassword}
                  helperText={stepThreeForm.formState.errors.confirmPassword?.message}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                          {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
            <AnimatedButton
              type="submit"
              fullWidth
              variant="contained"
              disabled={!stepThreeForm.formState.isValid || isLoading}
              sx={{ mt: 3 }}
            >
              {isLoading ? "Actualizando..." : "Actualizar Contraseña"}
            </AnimatedButton>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <AuthLayout currentPage="forgot-password">
      <Container maxWidth="sm" sx={{ mt: 8, zIndex: 1 }}>
        <Fade in timeout={1500}>
          <StyledPaper elevation={0}>
            {/* Header */}
            <Box sx={{ mb: 4, textAlign: "center" }}>
              <SecurityIcon sx={{ fontSize: 60, color: "#dc2626", mb: 2 }} />
              <Typography variant="h4" sx={{ mb: 1, fontWeight: "bold" }}>
                Recuperar Contraseña
              </Typography>
              <Typography variant="body1" sx={{ color: "#64748b" }}>
                Sigue los pasos para restablecer tu contraseña
              </Typography>
            </Box>

            {/* Step Indicator */}
            <Box sx={{ display: "flex", justifyContent: "center", mb: 4, gap: 2 }}>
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
            <Box sx={{ mt: 3, textAlign: "center" }}>
              <Button
                variant="text"
                onClick={() => (window.location.href = "/password/login")}
                sx={{ color: "#64748b" }}
              >
                ← Volver al Login
              </Button>
            </Box>
          </StyledPaper>
        </Fade>
      </Container>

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
    </AuthLayout>
  );
}