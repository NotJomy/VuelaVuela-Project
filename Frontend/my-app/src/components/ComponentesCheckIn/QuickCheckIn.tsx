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
import { searchByCode, searchByDocument, type Flight, verificarCheckinRealizado } from "../../services/checkInService";

// Styled TextField con diseño de checkout
const StyledTextField = styled(TextField)(({ error }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    fontSize: '0.95rem',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: error ? '#ef4444' : '#3b82f6',
      },
    },
    '&.Mui-focused': {
      backgroundColor: 'rgba(255, 255, 255, 1)',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: error ? '#ef4444' : '#3b82f6',
        borderWidth: '2px',
      },
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: error ? '#ef4444' : 'rgba(0, 0, 0, 0.23)',
    },
  },
  '& .MuiInputLabel-root': {
    color: error ? '#ef4444' : 'rgba(0, 0, 0, 0.6)',
    '&.Mui-focused': {
      color: error ? '#ef4444' : '#3b82f6',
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
      setError(`Por favor ingrese su ${checkInMethod === "codigo" ? "código de compra" : "número de documento"}`);
      return;
    }

    if (checkInMethod === "codigo" && inputValue.length < 6) {
      setError("El código de compra debe tener al menos 6 caracteres");
      return;
    }

    if (checkInMethod === "documento" && inputValue.length < 6) {
      setError("El número de documento debe tener al menos 6 dígitos");
      return;
    }

    setLoading(true);
    setError("");

    try {
      console.log(`🔍 Iniciando búsqueda por ${checkInMethod}: ${inputValue}`);
      let result;
      
      if (checkInMethod === "codigo") {
        console.log(`📞 Llamando searchByCode con: ${inputValue.trim().toUpperCase()}`);
        result = await searchByCode(inputValue.trim().toUpperCase());
        console.log('📊 Resultado de searchByCode:', result);
      } else {
        console.log(`📞 Llamando searchByDocument con: ${inputValue.trim()}`);
        result = await searchByDocument(inputValue.trim());
        console.log('📊 Resultado de searchByDocument:', result);
      }
      
      if (result.success) {
        if (checkInMethod === "codigo") {
          // Resultado único para código
          const flight = result.data;
          console.log('✈️ Vuelo encontrado:', flight);
          
          if (!flight) {
            setError('No se encontró ninguna compra con ese código');
            return;
          }
          
          console.log('🎫 Estado del check-in:', flight.checkInStatus);
          
          if (flight.checkInStatus === 'available') {
            // Verificar si ya se realizó el check-in
            try {
              // flight.id ya contiene el idvuelo directamente
              const idvuelo = parseInt(flight.id);
              const idcliente = flight.idcompra; // Usar idcompra como referencia
              
              if (idcliente && !isNaN(idvuelo)) {
                console.log('🔍 Verificando check-in previo:', { idvuelo, idcliente, flightId: flight.id });
                const verificacion = await verificarCheckinRealizado(idvuelo, idcliente);
                
                // El backend devuelve { success: true, checkinRealizado: true/false, data: {...} }
                if (verificacion.success && verificacion.checkinRealizado) {
                  setError('✅ El check-in ya fue realizado para este vuelo. Tu pase de abordar fue enviado a tu correo electrónico. Revisa tu bandeja de entrada o spam.');
                  return;
                }
              }
            } catch (err) {
              console.error('Error verificando check-in:', err);
              // Continuar en caso de error (fail-safe)
            }
            
            // Redirigir directamente al proceso de check-in
            console.log('✅ Check-in disponible, redirigiendo...');
            sessionStorage.setItem('checkInFlights', JSON.stringify([flight]));
            router.push(`/check-in/online/process?flightId=${flight.id}`);
          } else {
            console.log('❌ Check-in no disponible:', flight.checkInWindow);
            let errorMsg = 'Check-in no disponible';
            if (flight.checkInWindow) {
              errorMsg += `: ${flight.checkInWindow}`;
            }
            setError(errorMsg);
          }
        } else {
          // Múltiples resultados para documento
          const flights = result.data || [];
          console.log(`✈️ ${flights.length} vuelos encontrados para documento`);
          
          if (flights.length === 0) {
            setError('No se encontraron vuelos asociados a este documento. Verifique que el número de documento sea correcto.');
          } else {
            // Verificar si hay vuelos con check-in disponible
            const vuelosDisponibles = flights.filter((f: Flight) => f.checkInStatus === 'available');
            if (vuelosDisponibles.length === 0) {
              setError(`Se encontraron ${flights.length} vuelo(s) pero ninguno tiene check-in disponible en este momento.`);
            } else {
              // Guardar resultados en sessionStorage para mostrarlos
              sessionStorage.setItem('checkInFlights', JSON.stringify(flights));
              router.push('/check-in/results');
            }
          }
        }
      } else {
        console.log('❌ Error en la respuesta:', result);
        let errorMessage;
        
        if (result.error && result.error.includes('connection') || result.error && result.error.includes('network')) {
          errorMessage = 'Error de conexión. Verifique su conexión a internet e intente nuevamente.';
        } else {
          errorMessage = result.message || result.error || 
            `No se encontró una o compra con el ${checkInMethod === "codigo" ? "código" : "número de documento"} proporcionado`;
        }
        
        console.log('📄 Mensaje de error:', errorMessage);
        setError(errorMessage);
      }
    } catch (err) {
      console.error('❌ Error en check-in:', err);
      setError("Ha ocurrido un error de conexión. Por favor verifique su conexión a internet e intente nuevamente.");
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
    return checkInMethod === "codigo" ? "Código de Compra" : "Número de Documento (DNI)";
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
                    p: 2,
                    borderRadius: '12px',
                    border: '2px solid',
                    borderColor: checkInMethod === "codigo" ? '#2563eb' : '#e5e7eb',
                    mb: 2,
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
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: checkInMethod === "codigo" ? '#2563eb' : '#d1d5db',
                        backgroundColor: checkInMethod === "codigo" ? '#2563eb' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 2.5,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {checkInMethod === "codigo" && (
                        <Box 
                          sx={{
                            width: '8px',
                            height: '8px',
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
                        {checkInMethod === "codigo" ? "Código de Compra" : "Código de Reserva"}
                      </Typography>
                      <Typography 
                        sx={{
                          color: '#6b7280',
                          fontSize: '0.8125rem',
                          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        }}
                      >
                        Utiliza el código que recibiste al hacer tu compra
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
                    p: 2,
                    borderRadius: '12px',
                    border: '2px solid',
                    borderColor: checkInMethod === "documento" ? '#2563eb' : '#e5e7eb',
                    mb: 2,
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
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: checkInMethod === "documento" ? '#2563eb' : '#d1d5db',
                        backgroundColor: checkInMethod === "documento" ? '#2563eb' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 2.5,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {checkInMethod === "documento" && (
                        <Box 
                          sx={{
                            width: '8px',
                            height: '8px',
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
            {checkInMethod === "codigo" ? "Ingresa tu código de compra" : "Ingresa tu número de documento"}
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
                  padding: "16px 18px",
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
              ? "Tu código de compra tiene formato: ABC123XYZ" 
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
      <Box className="mt-8 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
        <Box className="flex items-center mb-4">
          <Icon name="Info" className="text-blue-600 mr-2" sx={{ fontSize: '1.25rem' }} />
          <Typography 
            sx={{
              fontSize: '1rem',
              fontWeight: '600',
              color: '#1e40af',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            }}
          >
            ¿Cómo encontrar tu código?
          </Typography>
        </Box>
        
        <div className="space-y-3">
          <div className="bg-white p-3 rounded-lg border border-blue-100">
            <Typography 
              sx={{
                fontSize: '0.875rem',
                fontWeight: '600',
                color: '#374151',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                mb: 1,
              }}
            >
              💳 Código de Compra
            </Typography>
            <Typography 
              sx={{
                fontSize: '0.8125rem',
                color: '#6b7280',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segue UI", Roboto, sans-serif',
                lineHeight: 1.4,
              }}
            >
              Formato: <strong>CMP-XXXXXX</strong> - Lo encuentras en tu email de confirmación de pago
            </Typography>
          </div>               
          <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
            <Typography 
              sx={{
                fontSize: '0.8125rem',
                color: '#92400e',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                lineHeight: 1.4,
                fontWeight: '500',
              }}
            >
              ℹ️ <strong>Importante:</strong> El check-in solo está disponible 24 horas antes de tu vuelo y únicamente para compras confirmadas.
            </Typography>
          </div>
        </div>
      </Box>
    </Box>
  );
}