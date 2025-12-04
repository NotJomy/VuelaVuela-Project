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
          
          // SIEMPRE verificar si ya se realizó el check-in antes de continuar
          try {
            const idvuelo = parseInt(flight.id);
            const idcliente = flight.idcompra || flight.idreserva;
            
            if (!idcliente || isNaN(idvuelo)) {
              console.error('❌ Datos incompletos:', { idvuelo, idcliente });
              setError('Error al validar los datos del vuelo');
              return;
            }
            
            console.log('🔍 Verificando check-in previo:', { idvuelo, idcliente, flightId: flight.id });
            const verificacion = await verificarCheckinRealizado(idvuelo, idcliente);
            console.log('📊 Respuesta verificación:', verificacion);
            
            // Si el check-in ya fue realizado, mostrar error inmediatamente
            if (verificacion.success && verificacion.data?.checkinRealizado === true) {
              console.log('❌ Check-in YA REALIZADO - Bloqueando acceso');
              setError('✈️ El check-in para este vuelo ya fue realizado anteriormente. Tu pase de abordar fue enviado a tu correo electrónico. Si no lo encuentras, revisa tu bandeja de spam.');
              return;
            }
            
            console.log('✅ Check-in NO realizado - Verificando disponibilidad...');
            
            // Ahora verificar si está disponible
            if (flight.checkInStatus === 'available') {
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
          } catch (err) {
            console.error('❌ Error verificando check-in:', err);
            setError('Error al verificar el estado del check-in. Por favor, intenta nuevamente.');
            return;
          }
        } else {
          // Múltiples resultados para documento
          const flights = result.data || [];
          console.log(`✈️ ${flights.length} vuelos encontrados para documento`);
          
          if (flights.length === 0) {
            setError('No se encontraron vuelos asociados a este documento. Verifique que el número de documento sea correcto.');
          } else {
            // Verificar estado de check-in para cada vuelo
            try {
              const apiUrl = process.env.NEXT_PUBLIC_API_URL || 
                (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
                  ? 'https://vuelavuela-project.onrender.com/api' 
                  : 'http://localhost:4000/api');
              const token = localStorage.getItem('token');
              
              console.log('🔍 Verificando check-in para cada vuelo...');
              
              const flightsConEstado = await Promise.all(
                flights.map(async (flight: Flight) => {
                  try {
                    const idvuelo = parseInt(flight.id);
                    const idcliente = flight.idcompra || flight.idreserva;
                    
                    if (!idcliente || isNaN(idvuelo)) {
                      console.warn(`⚠️ Datos incompletos para vuelo ${flight.flightNumber}`);
                      return flight;
                    }
                    
                    const checkResponse = await fetch(
                      `${apiUrl}/checkin/verificar/${idvuelo}/${idcliente}`,
                      {
                        headers: {
                          'Authorization': token ? `Bearer ${token}` : '',
                          'Content-Type': 'application/json'
                        }
                      }
                    );
                    
                    if (checkResponse.ok) {
                      const checkData = await checkResponse.json();
                      const tieneCheckin = Boolean(checkData.success && checkData.data?.checkinRealizado === true);
                      
                      console.log(`🎫 Vuelo ${flight.flightNumber} - Check-in realizado:`, tieneCheckin);
                      
                      if (tieneCheckin) {
                        // Marcar el vuelo como completado
                        return {
                          ...flight,
                          checkInStatus: 'completed',
                          checkInWindow: 'Check-in ya realizado'
                        };
                      }
                    }
                    
                    return flight;
                  } catch (error) {
                    console.error(`Error verificando vuelo ${flight.flightNumber}:`, error);
                    return flight;
                  }
                })
              );
              
              // Contar vuelos disponibles (excluyendo los que ya tienen check-in)
              const vuelosDisponibles = flightsConEstado.filter(
                (f: Flight) => f.checkInStatus === 'available'
              );
              
              console.log(`📊 Vuelos disponibles para check-in: ${vuelosDisponibles.length} de ${flightsConEstado.length}`);
              
              if (vuelosDisponibles.length === 0) {
                const vuelosConCheckin = flightsConEstado.filter(
                  (f: Flight) => f.checkInStatus === 'completed'
                ).length;
                
                if (vuelosConCheckin > 0) {
                  setError(`Se encontraron ${flights.length} vuelo(s), pero el check-in ya fue realizado para ${vuelosConCheckin === 1 ? 'este vuelo' : 'estos vuelos'}.`);
                } else {
                  setError(`Se encontraron ${flights.length} vuelo(s) pero ninguno tiene check-in disponible en este momento.`);
                }
              } else {
                // Guardar resultados en sessionStorage para mostrarlos
                sessionStorage.setItem('checkInFlights', JSON.stringify(flightsConEstado));
                router.push('/check-in/results');
              }
            } catch (err) {
              console.error('Error verificando check-ins:', err);
              // En caso de error, mostrar los vuelos sin verificar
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