"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Button,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Paper,
  Alert,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Icon } from "../index";
import { getTextFieldStyles } from "../../styles/tailwind-components";
import { searchByCode, searchByDocument } from "../../services/checkInService";

// Styled Components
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

export default function QuickCheckIn() {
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
      let result;
      
      if (checkInMethod === "codigo") {
        result = await searchByCode(inputValue.trim().toUpperCase());
      } else {
        result = await searchByDocument(inputValue.trim());
      }
      
      if (result.success && result.data) {
        if (checkInMethod === "codigo") {
          // Resultado único para código
          const flight = result.data;
          if (flight.checkInStatus === 'available') {
            // Redirigir directamente al proceso de check-in
            sessionStorage.setItem('checkInFlights', JSON.stringify([flight]));
            router.push(`/check-in/online/process?flightId=${flight.id}`);
          } else {
            setError(`Check-in no disponible: ${flight.checkInWindow}`);
          }
        } else {
          // Múltiples resultados para documento
          const flights = result.data;
          if (flights.length === 0) {
            setError("No se encontraron vuelos asociados a este documento");
          } else {
            // Guardar resultados en sessionStorage para mostrarlos
            sessionStorage.setItem('checkInFlights', JSON.stringify(flights));
            router.push('/check-in/results');
          }
        }
      } else {
        setError(result.message || result.error || 
          `No se encontró una reserva o compra con el ${checkInMethod === "codigo" ? "código" : "número de documento"} proporcionado`);
      }
    } catch (err) {
      console.error('Error en check-in:', err);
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
    <Box>
      {/* Header */}
      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: "bold", 
            color: "#1e3a8a", 
            mb: 2 
          }}
        >
          Check-In Rápido
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            color: "#64748b",
            fontSize: "1.1rem" 
          }}
        >
          Ingresa tu información para realizar el check-in de manera rápida y sencilla
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3, borderRadius: "12px" }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        {/* Method Selection */}
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h6" 
            sx={{ 
              fontSize: "1.2rem", 
              fontWeight: "600", 
              color: "#374151", 
              mb: 3 
            }}
          >
            Selecciona el método de check-in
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
                        width: "24px",
                        height: "24px",
                        borderRadius: "50%",
                        border: "2px solid",
                        borderColor: checkInMethod === "codigo" ? "#1e40af" : "#cbd5e1",
                        backgroundColor: checkInMethod === "codigo" ? "#1e40af" : "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        mr: 3,
                        transition: "all 0.2s ease",
                      }}
                    >
                      {checkInMethod === "codigo" && (
                        <Box
                          sx={{
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            backgroundColor: "white",
                          }}
                        />
                      )}
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: "600", color: "#374151", fontSize: "1.1rem", mb: 0.5 }}>
                        Código de Reserva
                      </Typography>
                      <Typography sx={{ color: "#64748b", fontSize: "0.9rem" }}>
                        Utiliza el código que recibiste al hacer tu reserva
                      </Typography>
                    </Box>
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
                        width: "24px",
                        height: "24px",
                        borderRadius: "50%",
                        border: "2px solid",
                        borderColor: checkInMethod === "documento" ? "#1e40af" : "#cbd5e1",
                        backgroundColor: checkInMethod === "documento" ? "#1e40af" : "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        mr: 3,
                        transition: "all 0.2s ease",
                      }}
                    >
                      {checkInMethod === "documento" && (
                        <Box
                          sx={{
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            backgroundColor: "white",
                          }}
                        />
                      )}
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: "600", color: "#374151", fontSize: "1.1rem", mb: 0.5 }}>
                        Número de Documento (DNI)
                      </Typography>
                      <Typography sx={{ color: "#64748b", fontSize: "0.9rem" }}>
                        Ingresa tu número de identificación personal
                      </Typography>
                    </Box>
                  </Box>
                </RadioOption>
              }
              sx={{ m: 0, width: "100%" }}
            />
          </RadioGroup>
        </Box>

        {/* Input Section */}
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h6" 
            sx={{ 
              fontSize: "1.1rem", 
              fontWeight: "600", 
              color: "#374151", 
              mb: 3 
            }}
          >
            {checkInMethod === "codigo" ? "Ingresa tu código de reserva" : "Ingresa tu número de documento"}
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
                fontSize: "1.2rem",
                fontWeight: "500",
                padding: "4px",
                "& input": {
                  textAlign: "center",
                  letterSpacing: checkInMethod === "codigo" ? "2px" : "1px",
                  padding: "16px 14px",
                },
              },
              startAdornment: (
                <Icon 
                  name={checkInMethod === "codigo" ? "CheckCircle" : "Person"} 
                  sx={{ 
                    color: "#64748b", 
                    mr: 1, 
                    fontSize: "1.5rem" 
                  }} 
                />
              ),
            }}
            InputLabelProps={{
              sx: {
                fontSize: "1rem",
                fontWeight: "500",
              },
            }}
          />

          {/* Help text */}
          <Typography 
            variant="body2" 
            sx={{ 
              color: "#64748b", 
              mt: 2, 
              textAlign: "center",
              fontStyle: "italic" 
            }}
          >
            {checkInMethod === "codigo" 
              ? "Tu código de reserva tiene formato: ABC123XYZ" 
              : "Ingresa solo números, sin espacios ni guiones"
            }
          </Typography>
        </Box>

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
          {loading ? "Procesando..." : "Continuar con Check-In"}
        </CheckInButton>
      </form>

      {/* Additional Help */}
      <Box sx={{ mt: 4, p: 3, backgroundColor: "#f8fafc", borderRadius: "12px" }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <Icon name="Info" sx={{ color: "#3b82f6", mr: 1 }} />
          <Typography variant="h6" sx={{ fontWeight: "600", color: "#374151" }}>
            ¿Necesitas ayuda?
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ color: "#64748b", lineHeight: 1.6 }}>
          • El check-in está disponible 24 horas antes de tu vuelo<br/>
          • Si tienes problemas, verifica que el código o documento esté correcto<br/>
          • Para asistencia inmediata, contacta a nuestro servicio al cliente
        </Typography>
      </Box>
    </Box>
  );
}