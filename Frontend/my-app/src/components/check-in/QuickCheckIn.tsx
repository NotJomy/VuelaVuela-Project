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

// Styled TextField con efectos similares al checkout
const StyledTextField = styled(TextField)(({ error }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    fontSize: '1.1rem',
    transition: 'all 0.3s ease-in-out',
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 16px rgba(59, 130, 246, 0.15)',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: error ? '#ef4444' : '#3b82f6',
        borderWidth: '2px',
      },
    },
    '&.Mui-focused': {
      backgroundColor: 'rgba(255, 255, 255, 1)',
      transform: 'translateY(-2px)',
      boxShadow: '0 12px 24px rgba(59, 130, 246, 0.2)',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: error ? '#ef4444' : '#1e40af',
        borderWidth: '2px',
      },
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: error ? '#ef4444' : 'rgba(0, 0, 0, 0.23)',
      borderWidth: '2px',
    },
  },
  '& .MuiInputLabel-root': {
    color: error ? '#ef4444' : 'rgba(0, 0, 0, 0.6)',
    fontSize: '1rem',
    fontWeight: '500',
    '&.Mui-focused': {
      color: error ? '#ef4444' : '#1e40af',
      fontWeight: '600',
    },
  },
}));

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
          variant="h4" 
          className="font-bold text-blue-900 mb-3"
        >
          Check-In Rápido
        </Typography>
        <Typography 
          variant="body1" 
          className="text-slate-600 text-lg"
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
        >
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        {/* Method Selection */}
        <Box className="mb-8">
          <Typography 
            variant="h6" 
            className="text-xl font-semibold text-gray-700 mb-4"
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
                  elevation={checkInMethod === "codigo" ? 4 : 0}
                  sx={{
                    p: 3,
                    borderRadius: '16px',
                    border: '2px solid',
                    borderColor: checkInMethod === "codigo" ? '#1e3a8a' : '#e2e8f0',
                    mb: 2,
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    background: checkInMethod === "codigo" 
                      ? 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)'
                      : 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    '&:hover': {
                      borderColor: '#3b82f6',
                      background: checkInMethod === "codigo"
                        ? 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)'
                        : 'rgba(248, 250, 252, 0.95)',
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 24px rgba(59, 130, 246, 0.2)',
                    },
                  }}
                >
                  <Box className="flex items-center">
                    <Box
                      sx={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        border: '3px solid',
                        borderColor: checkInMethod === "codigo" ? '#1e3a8a' : '#cbd5e1',
                        backgroundColor: checkInMethod === "codigo" ? '#1e3a8a' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 2,
                        transition: 'all 0.3s ease',
                        transform: checkInMethod === "codigo" ? 'scale(1.1)' : 'scale(1)',
                      }}
                    >
                      {checkInMethod === "codigo" && (
                        <Box 
                          sx={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            backgroundColor: 'white',
                            animation: 'pulse 1.5s ease-in-out infinite',
                            '@keyframes pulse': {
                              '0%, 100%': { opacity: 1 },
                              '50%': { opacity: 0.7 },
                            },
                          }}
                        />
                      )}
                    </Box>
                    <Box>
                      <Typography className="font-semibold text-gray-700 text-lg mb-1">
                        Código de Reserva
                      </Typography>
                      <Typography className="text-slate-600 text-sm">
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
                  elevation={checkInMethod === "documento" ? 4 : 0}
                  sx={{
                    p: 3,
                    borderRadius: '16px',
                    border: '2px solid',
                    borderColor: checkInMethod === "documento" ? '#1e3a8a' : '#e2e8f0',
                    mb: 2,
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    background: checkInMethod === "documento" 
                      ? 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)'
                      : 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    '&:hover': {
                      borderColor: '#3b82f6',
                      background: checkInMethod === "documento"
                        ? 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)'
                        : 'rgba(248, 250, 252, 0.95)',
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 24px rgba(59, 130, 246, 0.2)',
                    },
                  }}
                >
                  <Box className="flex items-center">
                    <Box
                      sx={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        border: '3px solid',
                        borderColor: checkInMethod === "documento" ? '#1e3a8a' : '#cbd5e1',
                        backgroundColor: checkInMethod === "documento" ? '#1e3a8a' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 2,
                        transition: 'all 0.3s ease',
                        transform: checkInMethod === "documento" ? 'scale(1.1)' : 'scale(1)',
                      }}
                    >
                      {checkInMethod === "documento" && (
                        <Box 
                          sx={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            backgroundColor: 'white',
                            animation: 'pulse 1.5s ease-in-out infinite',
                            '@keyframes pulse': {
                              '0%, 100%': { opacity: 1 },
                              '50%': { opacity: 0.7 },
                            },
                          }}
                        />
                      )}
                    </Box>
                    <Box>
                      <Typography className="font-semibold text-gray-700 text-lg mb-1">
                        Número de Documento (DNI)
                      </Typography>
                      <Typography className="text-slate-600 text-sm">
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
            variant="h6" 
            className="text-lg font-semibold text-gray-700 mb-4"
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
                  fontSize: "1.15rem",
                  fontWeight: "500",
                  padding: "6px 12px",
                  "& input": {
                    textAlign: "center",
                    letterSpacing: checkInMethod === "codigo" ? "3px" : "1px",
                    padding: "18px 14px",
                    fontWeight: "600",
                  },
                },
                startAdornment: (
                  <div className="mr-3 flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50 transition-all duration-300 group-hover:bg-blue-100">
                    <Icon 
                      name={checkInMethod === "codigo" ? "CheckCircle" : "Person"} 
                      sx={{ color: '#1e40af', fontSize: '1.5rem' }}
                    />
                  </div>
                ),
              },
            }}
          />

          {/* Help text */}
          <Typography 
            variant="body2" 
            className="text-slate-600 mt-3 text-center italic"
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
            py: 2.5,
            px: 4,
            fontSize: '1.125rem',
            fontWeight: '700',
            borderRadius: '14px',
            textTransform: 'none',
            marginTop: '32px',
            background: loading || !getCurrentInputValue().trim() 
              ? 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)'
              : 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #2563eb 100%)',
            color: 'white',
            boxShadow: loading || !getCurrentInputValue().trim()
              ? 'none'
              : '0 10px 30px rgba(30, 58, 138, 0.3)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              background: loading || !getCurrentInputValue().trim()
                ? 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)'
                : 'linear-gradient(135deg, #1e40af 0%, #2563eb 50%, #3b82f6 100%)',
              transform: loading || !getCurrentInputValue().trim() ? 'none' : 'translateY(-4px)',
              boxShadow: loading || !getCurrentInputValue().trim()
                ? 'none'
                : '0 16px 40px rgba(30, 58, 138, 0.4)',
            },
            '&:active': {
              transform: loading || !getCurrentInputValue().trim() ? 'none' : 'scale(0.98)',
            },
            '&:disabled': {
              cursor: 'not-allowed',
            },
          }}
          startIcon={
            loading ? (
              <CircularProgress size={24} sx={{ color: 'white' }} />
            ) : (
              <Icon name="FlightTakeoff" sx={{ fontSize: '1.5rem' }} />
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