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
import { searchByCode, searchByDocument } from "../../services/checkInService";

// Styled TextField mejorado con diseño profesional
const StyledTextField = styled(TextField)(({ error }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    fontSize: '0.95rem',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: error ? '#ef4444' : '#2563eb',
        borderWidth: '2px',
      },
    },
    '&.Mui-focused': {
      backgroundColor: '#ffffff',
      boxShadow: error ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : '0 0 0 3px rgba(37, 99, 235, 0.1)',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: error ? '#ef4444' : '#2563eb',
        borderWidth: '2px',
      },
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: error ? '#ef4444' : '#e5e7eb',
      borderWidth: '1.5px',
    },
  },
  '& .MuiInputLabel-root': {
    color: error ? '#ef4444' : '#6b7280',
    fontSize: '0.875rem',
    fontWeight: '500',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    '&.Mui-focused': {
      color: error ? '#ef4444' : '#2563eb',
      fontWeight: '600',
    },
  },
}));

// Radio personalizado
const StyledRadio = styled(Radio)({
  padding: '8px',
  '&.Mui-checked': {
    color: '#2563eb',
  },
  '& .MuiSvgIcon-root': {
    fontSize: '1.5rem',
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
    <Box className="max-w-3xl mx-auto">
      {/* Header */}
      <Box className="text-center mb-8">
        <Typography 
          sx={{
            fontSize: '1.75rem',
            fontWeight: '700',
            color: '#1f2937',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            mb: 2,
          }}
        >
          Check-In Rápido
        </Typography>
        <Typography 
          sx={{
            fontSize: '0.95rem',
            color: '#6b7280',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            lineHeight: 1.6,
          }}
        >
          Ingresa tu información para realizar el check-in de manera rápida y sencilla
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert 
          severity="error" 
          className="mb-6 rounded-xl"
          onClose={() => setError("")}
          sx={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontSize: '0.875rem',
          }}
        >
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        {/* Method Selection */}
        <Box className="mb-8">
          <Typography 
            sx={{
              fontSize: '1rem',
              fontWeight: '600',
              color: '#374151',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              mb: 3,
            }}
          >
            Selecciona el método de check-in
          </Typography>
          
          <RadioGroup
            value={checkInMethod}
            onChange={handleCheckInMethodChange}
            className="gap-0"
          >
            <FormControlLabel
              value="codigo"
              control={<Radio sx={{ display: "none" }} />}
              label={
                <Paper 
                  elevation={checkInMethod === "codigo" ? 2 : 0}
                  sx={{
                    p: 3.5,
                    borderRadius: '14px',
                    border: '2px solid',
                    borderColor: checkInMethod === "codigo" ? '#2563eb' : '#e5e7eb',
                    mb: 2.5,
                    cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    background: checkInMethod === "codigo" 
                      ? '#eff6ff'
                      : '#ffffff',
                    '&:hover': {
                      borderColor: '#2563eb',
                      background: checkInMethod === "codigo"
                        ? '#eff6ff'
                        : '#f9fafb',
                      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.15)',
                    },
                  }}
                >
                  <Box className="flex items-center">
                    <Box
                      sx={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: checkInMethod === "codigo" ? '#2563eb' : '#d1d5db',
                        backgroundColor: checkInMethod === "codigo" ? '#2563eb' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 3,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {checkInMethod === "codigo" && (
                        <Box 
                          sx={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            backgroundColor: 'white',
                          }}
                        />
                      )}
                    </Box>
                    <Box>
                      <Typography 
                        sx={{
                          fontWeight: '600',
                          color: '#1f2937',
                          fontSize: '0.95rem',
                          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                          mb: 0.5,
                        }}
                      >
                        Código de Reserva
                      </Typography>
                      <Typography 
                        sx={{
                          color: '#6b7280',
                          fontSize: '0.8125rem',
                          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        }}
                      >
                        Utiliza el código que recibiste al hacer tu reserva
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              }
              className="m-0 w-full"
            />
            
            <FormControlLabel
              value="documento"
              control={<Radio sx={{ display: "none" }} />}
              label={
                <Paper 
                  elevation={checkInMethod === "documento" ? 2 : 0}
                  sx={{
                    p: 3.5,
                    borderRadius: '14px',
                    border: '2px solid',
                    borderColor: checkInMethod === "documento" ? '#2563eb' : '#e5e7eb',
                    mb: 2.5,
                    cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    background: checkInMethod === "documento" 
                      ? '#eff6ff'
                      : '#ffffff',
                    '&:hover': {
                      borderColor: '#2563eb',
                      background: checkInMethod === "documento"
                        ? '#eff6ff'
                        : '#f9fafb',
                      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.15)',
                    },
                  }}
                >
                  <Box className="flex items-center">
                    <Box
                      sx={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: checkInMethod === "documento" ? '#2563eb' : '#d1d5db',
                        backgroundColor: checkInMethod === "documento" ? '#2563eb' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 3,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {checkInMethod === "documento" && (
                        <Box 
                          sx={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            backgroundColor: 'white',
                          }}
                        />
                      )}
                    </Box>
                    <Box>
                      <Typography 
                        sx={{
                          fontWeight: '600',
                          color: '#1f2937',
                          fontSize: '0.95rem',
                          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                          mb: 0.5,
                        }}
                      >
                        Número de Documento (DNI)
                      </Typography>
                      <Typography 
                        sx={{
                          color: '#6b7280',
                          fontSize: '0.8125rem',
                          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        }}
                      >
                        Ingresa tu número de identificación personal
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              }
              className="m-0 w-full"
            />
          </RadioGroup>
        </Box>

        {/* Input Section */}
        <Box className="mb-8">
          <Typography 
            sx={{
              fontSize: '0.95rem',
              fontWeight: '600',
              color: '#374151',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              mb: 3,
            }}
          >
            {checkInMethod === "codigo" ? "Ingresa tu código de reserva" : "Ingresa tu número de documento"}
          </Typography>
          
          <StyledTextField
            fullWidth
            label={getInputLabel()}
            placeholder={getPlaceholder()}
            value={getCurrentInputValue()}
            onChange={handleInputChange}
            disabled={loading}
            error={!!error}
            slotProps={{
              input: {
                sx: {
                  fontSize: "0.9375rem",
                  fontWeight: "500",
                  padding: "14px 16px",
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                  "& input": {
                    textAlign: "left",
                    letterSpacing: checkInMethod === "codigo" ? "2px" : "0.5px",
                    padding: "0",
                  },
                },
                startAdornment: (
                  <div className="mr-3 flex items-center justify-center w-9 h-9 rounded-lg bg-blue-50">
                    <Icon 
                      name={checkInMethod === "codigo" ? "CheckCircle" : "Person"} 
                      sx={{ color: '#2563eb', fontSize: '1.25rem' }}
                    />
                  </div>
                ),
              },
            }}
          />

          {/* Help text */}
          <Typography 
            sx={{
              fontSize: '0.8125rem',
              color: '#6b7280',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              mt: 2,
              textAlign: 'center',
              fontStyle: 'italic',
            }}
          >
            {checkInMethod === "codigo" 
              ? "Tu código de reserva tiene formato: ABC123XYZ" 
              : "Ingresa solo números, sin espacios ni guiones"
            }
          </Typography>
        </Box>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={loading || !getCurrentInputValue().trim()}
          fullWidth
          sx={{
            py: 2,
            px: 4,
            fontSize: '0.9375rem',
            fontWeight: '600',
            borderRadius: '12px',
            textTransform: 'none',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            marginTop: '24px',
            background: loading || !getCurrentInputValue().trim() 
              ? '#d1d5db'
              : '#2563eb',
            color: 'white',
            boxShadow: loading || !getCurrentInputValue().trim()
              ? 'none'
              : '0 4px 12px rgba(37, 99, 235, 0.3)',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              background: loading || !getCurrentInputValue().trim()
                ? '#d1d5db'
                : '#1d4ed8',
              transform: loading || !getCurrentInputValue().trim() ? 'none' : 'translateY(-2px)',
              boxShadow: loading || !getCurrentInputValue().trim()
                ? 'none'
                : '0 8px 16px rgba(37, 99, 235, 0.4)',
            },
            '&:active': {
              transform: loading || !getCurrentInputValue().trim() ? 'none' : 'translateY(0)',
            },
            '&:disabled': {
              cursor: 'not-allowed',
              color: 'white',
            },
          }}
          startIcon={
            loading ? (
              <CircularProgress size={20} sx={{ color: 'white' }} />
            ) : (
              <Icon name="FlightTakeoff" sx={{ fontSize: '1.25rem' }} />
            )
          }
        >
          {loading ? "Procesando..." : "Continuar con Check-In"}
        </Button>
      </form>

      {/* Additional Help */}
      <Box className="mt-8 p-5 bg-slate-50 rounded-xl border border-slate-200">
        <Box className="flex items-center mb-3">
          <Icon name="Info" className="text-blue-500 mr-2" />
          <Typography variant="h6" className="font-semibold text-gray-700">
            ¿Necesitas ayuda?
          </Typography>
        </Box>
        <Typography variant="body2" className="text-slate-600 leading-relaxed">
          • El check-in está disponible 24 horas antes de tu vuelo<br/>
          • Si tienes problemas, verifica que el código o documento esté correcto<br/>
          • Para asistencia inmediata, contacta a nuestro servicio al cliente
        </Typography>
      </Box>
    </Box>
  );
}