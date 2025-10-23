"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Paper,
  Fade,
  Alert,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Header, Icon } from "../../src/components";
import { TailwindStyles, MuiStyles, getTextFieldStyles } from "../../src/styles/tailwind-components";

// Styled Components
const GradientBackground = styled(Box)({
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)",
  display: "flex",
  flexDirection: "column",
});

const CheckInCard = styled(Paper)({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  padding: "40px",
  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  maxWidth: "600px",
  width: "100%",
  margin: "0 auto",
  "@media (max-width: 600px)": {
    padding: "24px",
    borderRadius: "16px",
    margin: "16px",
  },
});

const CheckInTitle = styled(Typography)({
  fontSize: "2rem",
  fontWeight: "bold",
  color: "#1e3a8a",
  textAlign: "center",
  marginBottom: "8px",
  "@media (max-width: 600px)": {
    fontSize: "1.5rem",
  },
});

const CheckInSubtitle = styled(Typography)({
  fontSize: "1rem",
  color: "#64748b",
  textAlign: "center",
  marginBottom: "32px",
  "@media (max-width: 600px)": {
    fontSize: "0.9rem",
    marginBottom: "24px",
  },
});

const RadioOption = styled(Paper)({
  padding: "16px 20px",
  borderRadius: "12px",
  border: "2px solid #e2e8f0",
  marginBottom: "16px",
  cursor: "pointer",
  transition: "all 0.3s ease",
  "&:hover": {
    borderColor: "#3b82f6",
    backgroundColor: "#f8fafc",
    transform: "translateY(-1px)",
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.15)",
  },
  "&.selected": {
    borderColor: "#1e40af",
    backgroundColor: "#dbeafe",
    boxShadow: "0 4px 16px rgba(30, 64, 175, 0.2)",
  },
});

const InputSection = styled(Box)({
  marginTop: "24px",
  marginBottom: "32px",
});

const CheckInButton = styled(Button)({
  width: "100%",
  padding: "16px",
  fontSize: "1.1rem",
  fontWeight: "600",
  borderRadius: "12px",
  background: "linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)",
  color: "white",
  textTransform: "none",
  marginTop: "24px",
  boxShadow: "0 8px 20px rgba(30, 58, 138, 0.3)",
  transition: "all 0.3s ease",
  "&:hover": {
    background: "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
    transform: "translateY(-2px)",
    boxShadow: "0 12px 24px rgba(30, 58, 138, 0.4)",
  },
  "&:disabled": {
    background: "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)",
    transform: "none",
    boxShadow: "none",
  },
});

const HelpText = styled(Typography)({
  fontSize: "0.875rem",
  color: "#64748b",
  textAlign: "center",
  marginTop: "24px",
  lineHeight: 1.6,
});

export default function CheckInPage() {
  const router = useRouter();
  const [checkInMethod, setCheckInMethod] = useState("codigo");
  const [reservationCode, setReservationCode] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheckInMethodChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCheckInMethod(event.target.value);
    setError("");
    setReservationCode("");
    setDocumentNumber("");
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value.toUpperCase();
    if (checkInMethod === "codigo") {
      setReservationCode(value);
    } else {
      setDocumentNumber(value);
    }
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    const inputValue = checkInMethod === "codigo" ? reservationCode : documentNumber;
    
    if (!inputValue.trim()) {
      setError(`Por favor ingrese su ${checkInMethod === "codigo" ? "código de reserva" : "número de documento"}`);
      return;
    }

    if (checkInMethod === "codigo" && inputValue.length < 6) {
      setError("El código de reserva debe tener al menos 6 caracteres");
      return;
    }

    if (checkInMethod === "documento" && inputValue.length < 6) {
      setError("El número de documento debe tener al menos 6 dígitos");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Aquí iría la lógica real de check-in
      // Por ahora simulamos una llamada a la API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simular éxito o error
      const isSuccess = Math.random() > 0.3; // 70% de éxito
      
      if (isSuccess) {
        // Redirigir a página de selección de asiento o resumen del check-in
        router.push(`/check-in/seat-selection?${checkInMethod}=${inputValue}`);
      } else {
        setError(`No se encontró una reserva con el ${checkInMethod === "codigo" ? "código" : "número de documento"} proporcionado`);
      }
    } catch (err) {
      setError("Ha ocurrido un error. Por favor intente nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  const getCurrentInputValue = () => {
    return checkInMethod === "codigo" ? reservationCode : documentNumber;
  };

  const getPlaceholder = () => {
    return checkInMethod === "codigo" ? "Ej: ABC123XYZ" : "Ej: 12345678";
  };

  const getInputLabel = () => {
    return checkInMethod === "codigo" ? "Código de Reserva" : "Número de Documento (DNI)";
  };

  return (
    <GradientBackground>
      {/* Header */}
      <Header showCartButton={false} showReserveButton={false} />
      
      {/* Main Content */}
      <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
        <Fade in timeout={800}>
          <CheckInCard elevation={0}>
            {/* Header Section */}
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", mb: 3 }}>
              <Box
                sx={{
                  width: "60px",
                  height: "60px",
                  backgroundColor: "rgba(30, 58, 138, 0.1)",
                  borderRadius: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mr: 2,
                }}
              >
                <Icon name="FlightTakeoff" sx={{ fontSize: "2rem", color: "#1e3a8a" }} />
              </Box>
              <Box>
                <CheckInTitle>Check-In Rápido</CheckInTitle>
              </Box>
            </Box>

            <CheckInSubtitle>
              Ingrese su información para realizar el check-in
            </CheckInSubtitle>

            {/* Error Alert */}
            {error && (
              <Fade in>
                <Alert 
                  severity="error" 
                  sx={{ mb: 3, borderRadius: "12px" }}
                  onClose={() => setError("")}
                >
                  {error}
                </Alert>
              </Fade>
            )}

            <form onSubmit={handleSubmit}>
              {/* Method Selection */}
              <Box sx={{ mb: 3 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontSize: "1.1rem", 
                    fontWeight: "600", 
                    color: "#374151", 
                    mb: 2 
                  }}
                >
                  Seleccione el método de check-in
                </Typography>
                
                <RadioGroup
                  value={checkInMethod}
                  onChange={handleCheckInMethodChange}
                  sx={{ gap: 0 }}
                >
                  <FormControlLabel
                    value="codigo"
                    control={<Radio sx={{ display: "none" }} />}
                    label={
                      <RadioOption className={checkInMethod === "codigo" ? "selected" : ""}>
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Box
                            sx={{
                              width: "20px",
                              height: "20px",
                              borderRadius: "50%",
                              border: "2px solid",
                              borderColor: checkInMethod === "codigo" ? "#1e40af" : "#cbd5e1",
                              backgroundColor: checkInMethod === "codigo" ? "#1e40af" : "transparent",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              mr: 2,
                              transition: "all 0.2s ease",
                            }}
                          >
                            {checkInMethod === "codigo" && (
                              <Box
                                sx={{
                                  width: "8px",
                                  height: "8px",
                                  borderRadius: "50%",
                                  backgroundColor: "white",
                                }}
                              />
                            )}
                          </Box>
                          <Typography sx={{ fontWeight: "500", color: "#374151" }}>
                            Código de Reserva
                          </Typography>
                        </Box>
                      </RadioOption>
                    }
                    sx={{ m: 0, width: "100%" }}
                  />
                  
                  <FormControlLabel
                    value="documento"
                    control={<Radio sx={{ display: "none" }} />}
                    label={
                      <RadioOption className={checkInMethod === "documento" ? "selected" : ""}>
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Box
                            sx={{
                              width: "20px",
                              height: "20px",
                              borderRadius: "50%",
                              border: "2px solid",
                              borderColor: checkInMethod === "documento" ? "#1e40af" : "#cbd5e1",
                              backgroundColor: checkInMethod === "documento" ? "#1e40af" : "transparent",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              mr: 2,
                              transition: "all 0.2s ease",
                            }}
                          >
                            {checkInMethod === "documento" && (
                              <Box
                                sx={{
                                  width: "8px",
                                  height: "8px",
                                  borderRadius: "50%",
                                  backgroundColor: "white",
                                }}
                              />
                            )}
                          </Box>
                          <Typography sx={{ fontWeight: "500", color: "#374151" }}>
                            Número de Documento (DNI)
                          </Typography>
                        </Box>
                      </RadioOption>
                    }
                    sx={{ m: 0, width: "100%" }}
                  />
                </RadioGroup>
              </Box>

              {/* Input Section */}
              <InputSection>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    fontSize: "1rem", 
                    fontWeight: "500", 
                    color: "#374151", 
                    mb: 2 
                  }}
                >
                  {checkInMethod === "codigo" ? "Ingrese su código de reserva" : "Ingrese su número de documento"}
                </Typography>
                
                <TextField
                  fullWidth
                  label={getInputLabel()}
                  placeholder={getPlaceholder()}
                  value={getCurrentInputValue()}
                  onChange={handleInputChange}
                  disabled={loading}
                  sx={getTextFieldStyles('base', !!error)}
                  InputProps={{
                    sx: {
                      fontSize: "1.1rem",
                      fontWeight: "500",
                      "& input": {
                        textAlign: "center",
                        letterSpacing: checkInMethod === "codigo" ? "2px" : "1px",
                      },
                    },
                  }}
                  InputLabelProps={{
                    sx: {
                      fontSize: "0.9rem",
                      fontWeight: "500",
                    },
                  }}
                />
              </InputSection>

              {/* Submit Button */}
              <CheckInButton
                type="submit"
                disabled={loading || !getCurrentInputValue().trim()}
                startIcon={
                  loading ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <Icon name="FlightTakeoff" />
                  )
                }
              >
                {loading ? "Procesando..." : "Continuar"}
              </CheckInButton>
            </form>

            {/* Help Text */}
            <HelpText>
              Si tiene problemas con el check-in, por favor contacte a nuestro servicio de atención al cliente
            </HelpText>
          </CheckInCard>
        </Fade>
      </Container>
    </GradientBackground>
  );
}