"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Header, Icon } from "../../src/components";
import { useAuth } from "../../src/contexts/AuthContext";
import { cartWithFlightService, EnrichedCartItem } from "../../src/services/cartWithFlightService";
import BookingService from "../../src/services/bookingService";
import TarjetasService from "../../src/services/TarjetasService";
import apiService from "../../src/services/api";
import { TravelerInfo, FlightClass, TransactionType } from "../../src/types/booking";
import { cn, TailwindStyles } from "../../src/styles/tailwind-components";
import {
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Paper,
  Alert,
  Snackbar,
  InputAdornment
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

// Styled TextField para consistencia visual
const StyledTextField = styled(TextField)(({ theme, error }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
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

// Styled FormControl para Select
const StyledFormControl = styled(FormControl)(({ error }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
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

// Styled DatePicker para consistencia visual
const StyledDatePickerField = styled(DatePicker)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  width: '100%',
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#3b82f6',
      },
    },
    '&.Mui-focused': {
      backgroundColor: 'rgba(255, 255, 255, 1)',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#3b82f6',
        borderWidth: '2px',
      },
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: 'rgba(0, 0, 0, 0.23)',
    },
    '&.Mui-error': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#ef4444',
      },
    },
  },
  '& .MuiInputLabel-root': {
    color: 'rgba(0, 0, 0, 0.6)',
    '&.Mui-focused': {
      color: '#3b82f6',
    },
    '&.Mui-error': {
      color: '#ef4444',
    },
  },
}));

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  // Obtener parámetros de la URL
  const flightIdsParam = searchParams.get('flights');
  const passengersParam = searchParams.get('passengers');
  const transactionType = (searchParams.get('type') as TransactionType) || 'compra';

  // Estados
  const [flights, setFlights] = useState<EnrichedCartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1); // 1: Info viajeros, 2: Selección pago, 3: Confirmación
  const [travelers, setTravelers] = useState<TravelerInfo[]>([]);
  const [flightClass, setFlightClass] = useState<FlightClass>('economica'); // Clase por defecto
  const [travelerClasses, setTravelerClasses] = useState<FlightClass[]>([]); // Clase individual por viajero
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [cards, setCards] = useState<any[]>([]);
  const [showAddCard, setShowAddCard] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  // Nuevo estado para controlar la cantidad de pasajeros
  const [passengerCounts, setPassengerCounts] = useState<{[flightId: number]: number}>({});
  
  // Estados para validaciones
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [fieldTouched, setFieldTouched] = useState<{[key: string]: boolean}>({});
  const [isValidating, setIsValidating] = useState(false);
  const [loadingCards, setLoadingCards] = useState(false);
  const [seatAvailability, setSeatAvailability] = useState<{[flightId: number]: {premium: number, economy: number}}>({});
  const [loadingSeatAvailability, setLoadingSeatAvailability] = useState(false);

  // Función para recargar tarjetas manualmentesientos por clase
  const checkSeatAvailability = async (flightId: number, flightType: string) => {
    try {
      const API_BASE_URL = 'https://vuelavuela-project.onrender.com/api';
      console.log('🌐 Checkout API_BASE_URL:', API_BASE_URL);
      const response = await fetch(`${API_BASE_URL}/vuelos/${flightId}/asientos`);
      
      if (!response.ok) {
        throw new Error('Error al obtener asientos');
      }
      
      const data = await response.json();
      const asientos = data.asientos || [];
      
      // Configuración de asientos según tipo de vuelo
      const isInternational = flightType?.toLowerCase() === 'internacional';
      const config = {
        nacional: { premiumRows: 7, premiumCols: ['A', 'C', 'D', 'F'] },
        internacional: { premiumRows: 13, premiumCols: ['A', 'C', 'D', 'F'] }
      };
      
      const flightConfig = isInternational ? config.internacional : config.nacional;
      
      // Contar asientos disponibles por clase
      let premiumAvailable = 0;
      let economyAvailable = 0;
      
      asientos.forEach((asiento: any) => {
        if (asiento.estado === 'disponible') {
          const row = parseInt(asiento.nombre.slice(1));
          const column = asiento.nombre.charAt(0);
          
          // Determinar si es premium o económico
          if (row <= flightConfig.premiumRows && flightConfig.premiumCols.includes(column)) {
            premiumAvailable++;
          } else if (row > flightConfig.premiumRows) {
            economyAvailable++;
          }
        }
      });
      
      return { premium: premiumAvailable, economy: economyAvailable };
    } catch (error) {
      console.error('Error verificando disponibilidad de asientos:', error);
      return { premium: 0, economy: 0 };
    }
  };

  // Función para recargar tarjetas manualmente
  const reloadCards = async () => {
    if (!user?.idcliente) return;
    
    setLoadingCards(true);
    try {
      const response = await TarjetasService.obtenerTarjetas(user.idcliente!);
      if (response.success && response.data) {
        setCards(response.data);
        showNotification("Tarjetas actualizadas", "success");
      }
    } catch (error) {
      console.error('Error recargando tarjetas:', error);
      showNotification("Error al actualizar tarjetas", "error");
    } finally {
      setLoadingCards(false);
    }
  };

  // Cargar vuelos del carrito
  useEffect(() => {
    const loadFlights = async () => {
      if (!user?.idcliente || !flightIdsParam) return;

      try {
        const allFlights = await cartWithFlightService.getEnrichedCart(user.idcliente);
        const flightIds = flightIdsParam.split(',').map(Number);
        const selectedFlights = allFlights.filter(f => flightIds.includes(f.idVuelo));
        
        const passengers = passengersParam?.split(',').map(Number) || [];
        const flightsWithPassengers = selectedFlights.map((flight, index) => ({
          ...flight,
          passengers: passengers[index] || 1
        }));

        setFlights(flightsWithPassengers);

        // Inicializar estado de cantidad de pasajeros
        const initialPassengerCounts: {[key: number]: number} = {};
        flightsWithPassengers.forEach(flight => {
          initialPassengerCounts[flight.idVuelo] = flight.passengers;
        });
        setPassengerCounts(initialPassengerCounts);

        // Calcular el máximo de pasajeros por vuelo (no la suma total)
        // Esto permite que el mismo viajero use múltiples vuelos
        const maxPassengersPerFlight = Math.max(...flightsWithPassengers.map(f => f.passengers));
        const initialTravelers = Array(maxPassengersPerFlight).fill(null).map(() => ({
          documento: '',
          nombres: '',
          apellidos: '',
          fechaNacimiento: '',
          genero: 'M' as 'M' | 'F' | 'Otro',
          telefono: '',
          correo: '',
          nombreContacto: '',
          telefonoContacto: ''
        }));
        setTravelers(initialTravelers);
        
        // Inicializar clases de viajeros (todos empiezan en económica)
        const initialClasses = Array(maxPassengersPerFlight).fill('economica' as FlightClass);
        setTravelerClasses(initialClasses);
        
        // Verificar disponibilidad de asientos para cada vuelo
        setLoadingSeatAvailability(true);
        const availabilityPromises = flightsWithPassengers.map(async (flight) => {
          const availability = await checkSeatAvailability(flight.idVuelo, flight.tipo);
          return { flightId: flight.idVuelo, availability };
        });
        
        const availabilityResults = await Promise.all(availabilityPromises);
        const availabilityMap: {[flightId: number]: {premium: number, economy: number}} = {};
        
        availabilityResults.forEach(result => {
          availabilityMap[result.flightId] = result.availability;
        });
        
        setSeatAvailability(availabilityMap);
        setLoadingSeatAvailability(false);
        
      } catch (error) {
        console.error('Error cargando vuelos:', error);
        showNotification("Error cargando información de vuelos", "error");
        setLoadingSeatAvailability(false);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading && isAuthenticated) {
      loadFlights();
    }
  }, [user, flightIdsParam, passengersParam, authLoading, isAuthenticated]);

  // Cargar tarjetas del cliente
  useEffect(() => {
    const loadCards = async () => {
      if (!user?.idcliente || transactionType === 'reserva') return;

      try {
        const response = await TarjetasService.obtenerTarjetas(user.idcliente!);
        if (response.success && response.data) {
          setCards(response.data);
        }
      } catch (error) {
        console.error('Error cargando tarjetas:', error);
      }
    };

    if (currentStep === 2) {
      loadCards();
    }
  }, [user, currentStep, transactionType]);

  // Recargar tarjetas cuando la ventana recibe foco (usuario regresa de agregar saldo)
  useEffect(() => {
    const handleFocus = () => {
      if (currentStep === 2 && transactionType === 'compra' && user?.idcliente) {
        const loadCards = async () => {
          try {
            const response = await TarjetasService.obtenerTarjetas(user.idcliente!);
            if (response.success && response.data) {
              setCards(response.data);
            }
          } catch (error) {
            console.error('Error recargando tarjetas:', error);
          }
        };
        loadCards();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [currentStep, transactionType, user?.idcliente]);

  const showNotification = (message: string, type: "success" | "error" | "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Función auxiliar para calcular edad
  const calcularEdad = (fechaNacimiento: string): number => {
    if (!fechaNacimiento) return -1;
    const birthDate = new Date(fechaNacimiento);
    const today = new Date();
    return Math.floor((today.getTime() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  };

  // Función para validar documentos duplicados (simplificada por ahora)
  const validarDocumentosDuplicados = (): { valido: boolean, errores: { [key: string]: string } } => {
    const errores: { [key: string]: string } = {};
    const documentosVistos: { [key: string]: number[] } = {};

    // Verificar duplicados en la sesión actual
    travelers.forEach((traveler, index) => {
      const doc = traveler.documento.trim().toLowerCase();
      if (doc) {
        if (!documentosVistos[doc]) {
          documentosVistos[doc] = [];
        }
        documentosVistos[doc].push(index);
      }
    });

    // Marcar documentos duplicados en la sesión
    Object.entries(documentosVistos).forEach(([doc, indexes]) => {
      if (indexes.length > 1) {
        indexes.forEach(index => {
          errores[`traveler_${index}_documento`] = 'No pueden haber pasajeros duplicados en la misma reserva';
        });
      }
    });

    return { valido: Object.keys(errores).length === 0, errores };
  };

  // Función para validar que los menores estén acompañados
  const validarMenoresAcompanados = (): string => {
    const adultos = travelers.filter(traveler => {
      const edad = calcularEdad(traveler.fechaNacimiento);
      return edad >= 18;
    });

    const menores = travelers.filter(traveler => {
      const edad = calcularEdad(traveler.fechaNacimiento);
      return edad < 18;
    });

    // Si hay menores, debe haber al menos un adulto
    if (menores.length > 0 && adultos.length === 0) {
      return 'Los menores de edad deben viajar acompañados por al menos un adulto';
    }

    return '';
  };

  // Validar información de un viajero con mensajes específicos
  const validateTravelerField = (field: keyof TravelerInfo, value: string, travelerIndex: number): string => {
    const fieldKey = `traveler_${travelerIndex}_${field}`;
    
    switch (field) {
      case 'documento':
        if (!value || value.trim().length === 0) {
          return 'El documento es obligatorio';
        }
        if (value.trim().length < 5) {
          return 'El documento debe tener al menos 5 caracteres';
        }
        if (!/^\d+$/.test(value.trim())) {
          return 'El documento solo debe contener números';
        }
        if (value.trim().length > 15) {
          return 'El documento no puede tener más de 15 dígitos';
        }
        break;
        
      case 'nombres':
        if (!value || value.trim().length === 0) {
          return 'Los nombres son obligatorios';
        }
        if (value.trim().length < 2) {
          return 'Los nombres deben tener al menos 2 caracteres';
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(value.trim())) {
          return 'Los nombres solo pueden contener letras y espacios';
        }
        if (value.trim().length > 50) {
          return 'Los nombres no pueden exceder 50 caracteres';
        }
        break;
        
      case 'apellidos':
        if (!value || value.trim().length === 0) {
          return 'Los apellidos son obligatorios';
        }
        if (value.trim().length < 2) {
          return 'Los apellidos deben tener al menos 2 caracteres';
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(value.trim())) {
          return 'Los apellidos solo pueden contener letras y espacios';
        }
        if (value.trim().length > 50) {
          return 'Los apellidos no pueden exceder 50 caracteres';
        }
        break;
        
      case 'fechaNacimiento':
        if (!value) {
          return 'La fecha de nacimiento es obligatoria';
        }
        const birthDate = new Date(value);
        const today = new Date();
        const age = Math.floor((today.getTime() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
        
        if (isNaN(birthDate.getTime())) {
          return 'Fecha de nacimiento inválida';
        }
        if (birthDate > today) {
          return 'La fecha de nacimiento no puede ser futura';
        }
        if (age < 0 || age > 120) {
          return 'La edad debe estar entre 0 y 120 años';
        }
        // Permitir menores de edad - la validación de acompañamiento se hace en validateAllTravelers
        break;
        
      case 'telefono':
        if (!value || value.trim().length === 0) {
          return 'El teléfono es obligatorio';
        }
        const cleanPhone = value.replace(/\D/g, '');
        if (cleanPhone.length !== 10) {
          return 'El teléfono debe tener exactamente 10 dígitos';
        }
        if (!/^3\d{9}$/.test(cleanPhone)) {
          return 'El teléfono debe ser un número móvil válido (3xxxxxxxxx)';
        }
        break;
        
      case 'correo':
        if (!value || value.trim().length === 0) {
          return 'El correo electrónico es obligatorio';
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value.trim())) {
          return 'El formato del correo electrónico es inválido';
        }
        if (value.trim().length > 100) {
          return 'El correo no puede exceder 100 caracteres';
        }
        break;
        
      case 'nombreContacto':
        if (!value || value.trim().length === 0) {
          return 'El nombre de contacto de emergencia es obligatorio';
        }
        if (value.trim().length < 2) {
          return 'El nombre de contacto debe tener al menos 2 caracteres';
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(value.trim())) {
          return 'El nombre de contacto solo puede contener letras y espacios';
        }
        if (value.trim().length > 50) {
          return 'El nombre de contacto no puede exceder 50 caracteres';
        }
        break;
        
      case 'telefonoContacto':
        if (!value || value.trim().length === 0) {
          return 'El teléfono de contacto es obligatorio';
        }
        const cleanContactPhone = value.replace(/\D/g, '');
        if (cleanContactPhone.length !== 10) {
          return 'El teléfono de contacto debe tener exactamente 10 dígitos';
        }
        if (!/^3\d{9}$/.test(cleanContactPhone)) {
          return 'El teléfono de contacto debe ser un número móvil válido (3xxxxxxxxx)';
        }
        break;
        
      default:
        break;
    }
    
    return '';
  };

  // Validar todos los viajeros
  const validateAllTravelers = (): boolean => {
    const errors: {[key: string]: string} = {};
    let hasErrors = false;

    // Validar cada viajero individualmente
    for (let i = 0; i < travelers.length; i++) {
      const traveler = travelers[i];
      
      // Validar cada campo (excepto documento, que se valida más abajo)
      Object.keys(traveler).forEach(fieldKey => {
        const field = fieldKey as keyof TravelerInfo;
        if (field !== 'documento') { // Documento se valida por separado para incluir duplicados
          const error = validateTravelerField(field, (traveler[field] as string) || '', i);
          if (error) {
            errors[`traveler_${i}_${field}`] = error;
            hasErrors = true;
          }
        }
      });
    }

    // Validar documentos y duplicados
    const validacionDocumentos = validarDocumentosDuplicados();
    if (!validacionDocumentos.valido) {
      Object.assign(errors, validacionDocumentos.errores);
      hasErrors = true;
    } else {
      // Si no hay duplicados, validar formato de documentos
      travelers.forEach((traveler, i) => {
        const error = validateTravelerField('documento', traveler.documento || '', i);
        if (error) {
          errors[`traveler_${i}_documento`] = error;
          hasErrors = true;
        }
      });
    }

    setValidationErrors(errors);
    
    // Si hay errores individuales, no continúes con validaciones grupales
    if (hasErrors) {
      const firstErrorKey = Object.keys(errors)[0];
      const [, travelerIndex, field] = firstErrorKey.split('_');
      showNotification(`Error en viajero ${parseInt(travelerIndex) + 1}: ${errors[firstErrorKey]}`, "error");
      return false;
    }

    // Validar reglas de menores acompañados
    const mensajeValidacion = validarMenoresAcompanados();
    if (mensajeValidacion) {
      showNotification(`Error de acompañamiento: ${mensajeValidacion}`, "error");
      return false;
    }
    
    return true;
  };

  // Validar campo individual en tiempo real
  const validateField = (travelerIndex: number, field: keyof TravelerInfo, value: string) => {
    const fieldKey = `traveler_${travelerIndex}_${field}`;
    const error = validateTravelerField(field, value, travelerIndex);
    
    setValidationErrors(prev => {
      const newErrors = { ...prev };
      if (error) {
        newErrors[fieldKey] = error;
      } else {
        delete newErrors[fieldKey];
      }
      return newErrors;
    });
    
    return error;
  };

  // Actualizar información de un viajero con validación
  const updateTraveler = (index: number, field: keyof TravelerInfo, value: string) => {
    const fieldKey = `traveler_${index}_${field}`;
    
    // Marcar campo como tocado
    setFieldTouched(prev => ({
      ...prev,
      [fieldKey]: true
    }));

    // Formatear el valor según el tipo de campo
    let formattedValue = value;
    if (field === 'telefono' || field === 'telefonoContacto') {
      formattedValue = value.replace(/\D/g, '').slice(0, 10);
    } else if (field === 'nombres' || field === 'apellidos' || field === 'nombreContacto') {
      formattedValue = value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '');
    } else if (field === 'documento') {
      formattedValue = value.replace(/\D/g, '').slice(0, 15);
    } else if (field === 'correo') {
      formattedValue = value.toLowerCase().trim();
    }

    // Actualizar el estado
    const newTravelers = [...travelers];
    (newTravelers[index] as any)[field] = formattedValue;
    setTravelers(newTravelers);

    // Validar el campo después de un pequeño delay para evitar validación excesiva
    setTimeout(() => {
      validateField(index, field, formattedValue);
    }, 300);
  };

  // Función para actualizar la cantidad de pasajeros de un vuelo
  const updatePassengerCount = (flightId: number, newCount: number) => {
    if (newCount < 1 || newCount > 5) return; // Validar límites
    
    // Actualizar el estado de cantidad de pasajeros
    setPassengerCounts(prev => ({
      ...prev,
      [flightId]: newCount
    }));
    
    // Actualizar la lista de vuelos con la nueva cantidad
    const updatedFlights = flights.map(flight => 
      flight.idVuelo === flightId 
        ? { ...flight, passengers: newCount }
        : flight
    );
    setFlights(updatedFlights);
    
    // Recalcular el máximo de pasajeros por vuelo (no la suma total)
    const maxPassengersPerFlight = Math.max(...updatedFlights.map(f => f.passengers));
    
    // Crear nueva lista de viajeros manteniendo los datos existentes
    const newTravelers = Array(maxPassengersPerFlight).fill(null).map((_, index) => {
      if (index < travelers.length) {
        return travelers[index]; // Mantener datos existentes
      } else {
        // Nuevo viajero vacío
        return {
          documento: '',
          nombres: '',
          apellidos: '',
          fechaNacimiento: '',
          genero: 'M' as 'M' | 'F' | 'Otro',
          telefono: '',
          correo: '',
          nombreContacto: '',
          telefonoContacto: ''
        };
      }
    });
    
    setTravelers(newTravelers);
    
    // Ajustar también las clases de viajeros
    const newTravelerClasses = Array(maxPassengersPerFlight).fill(null).map((_, index) => {
      if (index < travelerClasses.length) {
        return travelerClasses[index]; // Mantener clases existentes
      } else {
        return flightClass; // Nueva clase por defecto
      }
    });
    setTravelerClasses(newTravelerClasses);
    
    showNotification(`Actualizado a ${newCount} pasajero${newCount > 1 ? 's' : ''} para este vuelo`, "info");
  };

  // Función para actualizar la clase de un viajero individual
  const updateTravelerClass = (travelerIndex: number, newClass: FlightClass) => {
    // Verificar disponibilidad antes de cambiar la clase
    const canChangeClass = canSelectClass(newClass);
    if (!canChangeClass.allowed) {
      showNotification(canChangeClass.message, "error");
      return;
    }
    
    const newTravelerClasses = [...travelerClasses];
    newTravelerClasses[travelerIndex] = newClass;
    setTravelerClasses(newTravelerClasses);
    showNotification(`Clase ${newClass === 'economica' ? 'Económica' : 'Primera'} asignada al viajero ${travelerIndex + 1}`, "info");
  };

  // Función para verificar si se puede seleccionar una clase
  const canSelectClass = (selectedClass: FlightClass): {allowed: boolean, message: string} => {
    if (loadingSeatAvailability) {
      return { allowed: false, message: "Verificando disponibilidad de asientos..." };
    }
    
    // Calcular total de pasajeros que necesitan esa clase
    const totalPassengersNeeded = Object.values(passengerCounts).reduce((sum, count) => sum + count, 0);
    
    // Verificar disponibilidad en todos los vuelos
    for (const flight of flights) {
      const availability = seatAvailability[flight.idVuelo];
      if (!availability) {
        return { allowed: false, message: "No se pudo verificar la disponibilidad de asientos" };
      }
      
      const passengersForThisFlight = passengerCounts[flight.idVuelo] || flight.passengers;
      const availableSeats = selectedClass === 'primera' ? availability.premium : availability.economy;
      
      if (availableSeats < passengersForThisFlight) {
        const className = selectedClass === 'primera' ? 'Primera Clase' : 'Económica';
        return {
          allowed: false,
          message: `No hay suficientes asientos de ${className} disponibles en el vuelo ${flight.codigoVuelo}. Disponibles: ${availableSeats}, Necesarios: ${passengersForThisFlight}`
        };
      }
    }
    
    return { allowed: true, message: "" };
  };

  // Función para aplicar una clase a todos los viajeros
  const applyClassToAll = (newClass: FlightClass) => {
    // Verificar disponibilidad antes de cambiar la clase
    const canChangeClass = canSelectClass(newClass);
    if (!canChangeClass.allowed) {
      showNotification(canChangeClass.message, "error");
      return;
    }
    
    setFlightClass(newClass);
    const newTravelerClasses = Array(travelers.length).fill(newClass);
    setTravelerClasses(newTravelerClasses);
    showNotification(`Clase ${newClass === 'economica' ? 'Económica' : 'Primera'} aplicada a todos los viajeros`, "success");
  };

  // Función para obtener la clase de un viajero específico
  const getTravelerClass = (travelerIndex: number): FlightClass => {
    return travelerClasses[travelerIndex] || flightClass;
  };

  // Auto-rellenar con datos del usuario para el primer viajero
  const autoFillClientData = async () => {
    if (!user || !user.idcliente) {
      showNotification("No se pudo identificar el usuario", "error");
      return;
    }

    try {
      setLoading(true);
      showNotification("Cargando datos del usuario...", "info");
      
      // Obtener datos completos del cliente desde la base de datos
      const clienteCompleto = await apiService.getClienteById(user.idcliente);
      
      console.log('📋 Datos del cliente completo:', clienteCompleto);
      console.log('📅 Fecha original (fechaNacimiento):', clienteCompleto.fechaNacimiento);
      console.log('📅 Fecha original (fechanacimiento):', (clienteCompleto as any).fechanacimiento);
      
      const newTravelers = [...travelers];
      
      // Formatear fecha de nacimiento para dayjs y input date (YYYY-MM-DD)
      let fechaNacimientoFormatted = '';
      const fechaOriginal = clienteCompleto.fechaNacimiento || (clienteCompleto as any).fechanacimiento;
      
      if (fechaOriginal) {
        console.log('🔄 Procesando fecha:', fechaOriginal, 'Tipo:', typeof fechaOriginal);
        try {
          // Usar dayjs para manejar la conversión - detectar formato automáticamente
          let fechaDayjs;
          
          if (typeof fechaOriginal === 'string') {
            // Si contiene 'T' es formato ISO
            if (fechaOriginal.includes('T')) {
              // Formato ISO: "1984-10-10T05:00:00.000Z"
              fechaDayjs = dayjs(fechaOriginal);
              console.log('📅 Detectado formato ISO timestamp');
            } else if (fechaOriginal.includes('/')) {
              // Formato DD/MM/YYYY
              fechaDayjs = dayjs(fechaOriginal, 'DD/MM/YYYY');
              console.log('📅 Detectado formato DD/MM/YYYY');
            } else {
              // Formato YYYY-MM-DD o similar
              fechaDayjs = dayjs(fechaOriginal);
              console.log('📅 Detectado formato estándar');
            }
          } else {
            // Si es Date object o timestamp
            fechaDayjs = dayjs(fechaOriginal);
            console.log('📅 Detectado formato Date object');
          }
          
          if (fechaDayjs.isValid()) {
            fechaNacimientoFormatted = fechaDayjs.format('YYYY-MM-DD');
            console.log('✅ Fecha formateada para DatePicker:', fechaNacimientoFormatted);
            console.log('📊 Fecha dayjs válida:', fechaDayjs.format('DD/MM/YYYY'));
          } else {
            console.warn('⚠️ Fecha inválida después del procesamiento dayjs');
          }
        } catch (error) {
          console.warn('❌ Error formateando fecha de nacimiento con dayjs:', error);
        }
      }
      
      // Mapear los campos de la tabla cliente a los campos del viajero
      newTravelers[0] = {
        documento: clienteCompleto.cedula?.toString() || '',
        nombres: clienteCompleto.nombre || '',
        apellidos: clienteCompleto.apellido || '',
        fechaNacimiento: fechaNacimientoFormatted,
        genero: (clienteCompleto.genero === 'M' || clienteCompleto.genero === 'F' || clienteCompleto.genero === 'Otro') 
          ? clienteCompleto.genero 
          : 'M',
        telefono: '', // Campo no disponible en la tabla cliente, dejar en blanco para que el usuario lo complete
        correo: clienteCompleto.correo || '',
        nombreContacto: '', // Campo no disponible en la tabla cliente, dejar en blanco para que el usuario lo complete
        telefonoContacto: '' // Campo no disponible en la tabla cliente, dejar en blanco para que el usuario lo complete
      };
      
      setTravelers(newTravelers);
      
      // Forzar actualización del componente para que se reflejen los cambios
      setTimeout(() => {
        console.log('🔄 Estado actualizado, verificando valor del campo fecha:', newTravelers[0].fechaNacimiento);
        console.log('✅ DatePicker debería mostrar la fecha automáticamente');
        console.log('📊 Datos completos del primer viajero:', newTravelers[0]);
      }, 100);
      
      // Limpiar errores de validación para el primer viajero
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        // Limpiar errores del primer viajero
        Object.keys(newErrors).forEach(key => {
          if (key.startsWith('traveler_0_')) {
            delete newErrors[key];
          }
        });
        return newErrors;
      });
      
      showNotification("Datos del primer viajero rellenados automáticamente", "success");
      console.log('✅ Datos del viajero actualizados:', newTravelers[0]);
      
    } catch (error) {
      console.error('❌ Error al auto-rellenar datos:', error);
      showNotification("Error al cargar los datos del usuario", "error");
    } finally {
      setLoading(false);
    }
  };

  // Avanzar al siguiente paso
  const nextStep = () => {
    if (currentStep === 1) {
      const isValid = validateAllTravelers();
      if (!isValid) return;
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (transactionType === 'compra') {
        if (!selectedCard) {
          showNotification("Seleccione un método de pago", "error");
          return;
        }
        
        // Validar saldo suficiente
        const selectedCardData = cards.find(c => c.idmetodo === selectedCard);
        if (selectedCardData) {
          const totalCost = calcularTotal(); // Usar la nueva función que considera las clases
          const saldoActual = selectedCardData.saldo || 0;
          
          if (saldoActual < totalCost) {
            showNotification(
              `Saldo insuficiente. Necesita $${totalCost.toLocaleString('es-CO')} pero solo tiene $${saldoActual.toLocaleString('es-CO')}. Agregue saldo a su tarjeta.`, 
              "error"
            );
            return;
          }
        }
      }
      setCurrentStep(3);
    }
  };

  // Retroceder al paso anterior
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Procesar la compra o reserva
  const processTransaction = async () => {
    if (!user?.idcliente) {
      showNotification("Error: Usuario no válido", "error");
      return;
    }

    // Verificar que tenemos un token de acceso
    const token = typeof window !== 'undefined' ? localStorage.getItem('vuelavuela_token') : null;
    if (!token) {
      showNotification("Error: Sesión expirada. Por favor, inicie sesión nuevamente.", "error");
      setTimeout(() => router.push('/password/login'), 2000);
      return;
    }

    setProcessing(true);

    try {
      // Procesar cada vuelo del carrito con los mismos viajeros
      for (const [flightIndex, flight] of flights.entries()) {
        const passengers = passengerCounts[flight.idVuelo] || flight.passengers;
        
        // Usar los mismos viajeros para todos los vuelos (tomar solo la cantidad necesaria)
        const flightTravelers = travelers.slice(0, passengers);
        const flightTravelerClasses = travelerClasses.slice(0, passengers);
        
        // Calcular total para este vuelo considerando las clases individuales
        const total = calcularCostoVuelo(flight, flightIndex);

        if (transactionType === 'compra') {
          if (!selectedCard) {
            throw new Error("No se ha seleccionado un método de pago");
          }

          const result = await BookingService.createCompra(
            user.idcliente,
            flight.idVuelo,
            flightTravelers, // Los mismos viajeros para cada vuelo
            flightTravelerClasses[0] || flightClass, // Usar primera clase del grupo o clase por defecto
            total,
            selectedCard
          );

          if (!result.success) {
            throw new Error(result.message || "Error procesando compra");
          }
        } else {
          const result = await BookingService.createReserva(
            user.idcliente,
            flight.idVuelo,
            flightTravelers,
            flightTravelerClasses[0] || flightClass, // Usar primera clase del grupo o clase por defecto
            total
          );

          if (!result.success) {
            throw new Error(result.message || "Error procesando reserva");
          }
        }
      }

      // Limpiar el carrito después de la compra/reserva exitosa
      for (const flight of flights) {
        await cartWithFlightService.removeFlightFromCart(user.idcliente, flight.idVuelo);
      }

      showNotification(
        transactionType === 'compra' 
          ? "¡Compra realizada exitosamente!" 
          : "¡Reserva creada exitosamente! Válida por 24 horas.",
        "success"
      );

      // Redirigir según el tipo de transacción
      setTimeout(() => {
        if (transactionType === 'compra') {
          router.push('/historial-vuelos');
        } else {
          router.push('/cart'); // Reserva -> volver al carrito
        }
      }, 2000);

    } catch (error: any) {
      console.error('Error procesando transacción:', error);
      
      // Manejar errores específicos de autenticación
      if (error.message?.includes('Token de acceso') || error.message?.includes('401') || error.message?.includes('Unauthorized')) {
        showNotification("Sesión expirada. Redirigiendo al inicio de sesión...", "error");
        setTimeout(() => router.push('/password/login'), 2000);
      } else {
        showNotification(error.message || "Error procesando la transacción", "error");
      }
    } finally {
      setProcessing(false);
    }
  };

  // Calcular totales con clases individuales
  const calcularTotal = () => {
    let total = 0;
    
    flights.forEach((flight) => {
      const passengers = passengerCounts[flight.idVuelo] || flight.passengers;
      
      // Calcular costo para cada pasajero de este vuelo
      // Los mismos viajeros se aplican a todos los vuelos
      for (let i = 0; i < passengers; i++) {
        const travelerClass = getTravelerClass(i);
        let passengerCost = flight.costo;
        
        // Agregar 70% si es primera clase
        if (travelerClass === 'primera') {
          passengerCost = flight.costo * 1.7; // 100% + 70% = 170% = 1.7
        }
        
        total += passengerCost;
      }
    });
    
    return total;
  };

  // Función auxiliar para obtener el costo de un vuelo específico con clases
  const calcularCostoVuelo = (flight: EnrichedCartItem, flightIndex: number) => {
    const passengers = passengerCounts[flight.idVuelo] || flight.passengers;
    let total = 0;
    
    // Calcular costo para cada pasajero de este vuelo
    // Los mismos viajeros se aplican a todos los vuelos
    for (let i = 0; i < passengers; i++) {
      const travelerClass = getTravelerClass(i);
      let passengerCost = flight.costo;
      
      if (travelerClass === 'primera') {
        passengerCost = flight.costo * 1.7;
      }
      
      total += passengerCost;
    }
    
    return total;
  };

  // Calcular el precio de la carta según la clase seleccionada
  const calcularPrecioCarta = () => {
    if (flights.length === 0) return 0;
    
    // Obtener el primer vuelo como referencia para la carta
    const firstFlight = flights[0];
    const baseCost = firstFlight.costo;
    
    if (flightClass === 'primera') {
      return baseCost * 1.7; // +70%
    }
    
    return baseCost; // Clase económica
  };

  if (authLoading || loading) {
    return (
      <>
        <Header showCartButton={false} />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-slate-600 font-medium">Cargando...</p>
          </div>
        </div>
      </>
    );
  }

  if (!isAuthenticated || !user) {
    router.push('/password/login');
    return null;
  }

  return (
    <>
      <Header showCartButton={false} />

      {/* Notificaciones MUI */}
      {notification && (
        <Snackbar
          open={true}
          autoHideDuration={6000}
          onClose={() => setNotification(null)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          sx={{ top: { xs: 80, sm: 90 } }}
        >
          <Alert
            onClose={() => setNotification(null)}
            severity={
              notification.type === "success" ? "success" :
              notification.type === "error" ? "error" :
              "info"
            }
            variant="filled"
            sx={{
              borderRadius: '12px',
              fontWeight: 600,
              fontSize: '14px',
              minWidth: '300px',
            }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      )}

      <div className="min-h-screen bg-gray-50 pt-32 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => router.back()}
              className={cn(
                "flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4",
                "py-2 px-3 rounded-lg hover:bg-blue-50",
                "transition-all duration-300 font-medium",
                "hover:scale-105 active:scale-95"
              )}
            >
              <Icon name="ArrowBack" className="w-5 h-5" />
              Volver al carrito
            </button>
            <h1 className="text-3xl font-bold text-slate-800">
              {transactionType === 'compra' ? 'Finalizar Compra' : 'Crear Reserva'}
            </h1>
            <p className="text-slate-600 mt-2">
              {transactionType === 'compra' 
                ? 'Complete la información para proceder con el pago' 
                : 'Su reserva será válida por 24 horas'}
            </p>
          </div>

          {/* Stepper mejorado */}
          <div className="mb-12">
            <div className="flex items-center justify-between max-w-3xl mx-auto">
              {[1, 2, 3].map((step) => (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        "w-16 h-16 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 shadow-lg",
                        currentStep >= step
                          ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-blue-200"
                          : "bg-gray-200 text-gray-500 shadow-gray-100",
                        currentStep === step && "ring-4 ring-blue-200 scale-110"
                      )}
                    >
                      {currentStep > step ? (
                        <Icon name="CheckCircle" className="w-8 h-8" />
                      ) : (
                        step
                      )}
                    </div>
                    <div className="mt-3 text-center">
                      <span className={cn(
                        "text-sm font-medium transition-colors",
                        currentStep >= step ? "text-blue-600" : "text-gray-500"
                      )}>
                        {step === 1 && "Información"}
                        {step === 2 && (transactionType === 'compra' ? "Pago & Clase" : "Clase de Vuelo")}
                        {step === 3 && "Confirmación"}
                      </span>
                      <div className={cn(
                        "text-xs mt-1 transition-colors",
                        currentStep >= step ? "text-blue-500" : "text-gray-400"
                      )}>
                        {step === 1 && "de viajeros"}
                        {step === 2 && (transactionType === 'compra' ? "y método" : "")}
                        {step === 3 && "final"}
                      </div>
                    </div>
                  </div>
                  {step < 3 && (
                    <div className={cn(
                      "flex-1 h-2 mx-4 rounded-full transition-colors duration-300",
                      currentStep > step ? "bg-gradient-to-r from-blue-500 to-blue-600" : "bg-gray-200"
                    )}></div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Formulario principal */}
            <div className="lg:col-span-2">
              <Card 
                elevation={8} 
                sx={{ 
                  borderRadius: '24px',
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.3)'
                }}
              >
                <CardContent sx={{ p: { xs: 3, sm: 4, md: 5 } }}>
                  {/* Paso 1: Información de viajeros */}
                  {currentStep === 1 && (
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Typography variant="h4" component="h2" fontWeight="bold" color="primary">
                          Información de Viajeros
                        </Typography>
                        <button
                          onClick={autoFillClientData}
                          className={cn(
                            "py-3 px-4 bg-gradient-to-r from-emerald-600 to-emerald-700",
                            "hover:from-emerald-700 hover:to-emerald-800",
                            "text-white font-bold rounded-xl",
                            "transition-all duration-300 shadow-lg hover:shadow-xl",
                            "hover:scale-105 active:scale-95",
                            "flex items-center gap-2"
                          )}
                        >
                          <Icon name="Person" className="w-4 h-4" />
                          Auto-rellenar mis datos
                        </button>
                      </Box>

                      {/* Sección de selección de cantidad de pasajeros */}
                      <Box sx={{ mb: 4 }}>
                        <Typography variant="h6" component="h3" gutterBottom fontWeight="bold" color="primary.main">
                          <Icon name="Settings" className="mr-2 w-5 h-5 inline" />
                          Cantidad de Pasajeros
                        </Typography>
                        
                        {/* Controles simplificados por vuelo */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 3 }}>
                          {flights.map((flight, index) => (
                            <Box 
                              key={flight.idVuelo} 
                              sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'space-between',
                                p: 3,
                                backgroundColor: 'background.paper',
                                borderRadius: '12px',
                                border: '1px solid',
                                borderColor: 'divider',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                              }}
                            >
                              <Typography variant="body1" fontWeight="bold" color="primary.main">
                                <Icon name="Flight" className="mr-2 w-4 h-4 inline" />
                                {flight.origen} → {flight.destino}
                              </Typography>
                              
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <button
                                  onClick={() => updatePassengerCount(flight.idVuelo, (passengerCounts[flight.idVuelo] || flight.passengers) - 1)}
                                  disabled={(passengerCounts[flight.idVuelo] || flight.passengers) <= 1}
                                  className={cn(
                                    "w-10 h-10 rounded-xl bg-gradient-to-r from-red-100 to-red-200",
                                    "hover:from-red-200 hover:to-red-300",
                                    "disabled:opacity-50 disabled:cursor-not-allowed",
                                    "flex items-center justify-center transition-all duration-300",
                                    "hover:scale-110 active:scale-95 shadow-sm hover:shadow-md",
                                    "disabled:hover:scale-100"
                                  )}
                                >
                                  <span className="text-red-600 font-bold text-lg">-</span>
                                </button>
                                
                                <Box
                                  sx={{
                                    minWidth: '50px',
                                    textAlign: 'center',
                                    py: 1,
                                    px: 2,
                                    border: '2px solid',
                                    borderColor: 'primary.main',
                                    borderRadius: '12px',
                                    backgroundColor: 'primary.50',
                                    boxShadow: 1
                                  }}
                                >
                                  <Typography variant="h6" fontWeight="bold" color="primary.main">
                                    {passengerCounts[flight.idVuelo] || flight.passengers}
                                  </Typography>
                                </Box>
                                
                                <button
                                  onClick={() => updatePassengerCount(flight.idVuelo, (passengerCounts[flight.idVuelo] || flight.passengers) + 1)}
                                  disabled={(passengerCounts[flight.idVuelo] || flight.passengers) >= 5}
                                  className={cn(
                                    "w-10 h-10 rounded-xl bg-gradient-to-r from-green-100 to-green-200",
                                    "hover:from-green-200 hover:to-green-300",
                                    "disabled:opacity-50 disabled:cursor-not-allowed",
                                    "flex items-center justify-center transition-all duration-300",
                                    "hover:scale-110 active:scale-95 shadow-sm hover:shadow-md",
                                    "disabled:hover:scale-100"
                                  )}
                                >
                                  <Icon name="Add" className="w-4 h-4 text-green-600" />
                                </button>
                              </Box>
                            </Box>
                          ))}
                        </Box>
                        
                        {/* Total simplificado */}
                        <Box sx={{ mt: 3, textAlign: 'center' }}>
                          <Typography variant="body1" fontWeight="bold" color="primary.main">
                            Total: {Object.values(passengerCounts).length > 0 
                              ? Object.values(passengerCounts).reduce((sum, count) => sum + count, 0)
                              : flights.reduce((sum, f) => sum + f.passengers, 0)} pasajeros
                          </Typography>
                        </Box>
                      </Box>

                      <div className="space-y-8">
                        {travelers.map((traveler, index) => (
                          <Card 
                            key={index} 
                            variant="outlined" 
                            sx={{ 
                              borderRadius: '16px',
                              border: '2px solid',
                              borderColor: 'rgba(59, 130, 246, 0.1)',
                              backgroundColor: 'rgba(248, 250, 252, 0.6)',
                              '&:hover': {
                                borderColor: 'rgba(59, 130, 246, 0.2)',
                                backgroundColor: 'rgba(248, 250, 252, 0.8)',
                              },
                              transition: 'all 0.2s ease-in-out'
                            }}
                          >
                            <CardContent sx={{ p: 3 }}>
                              <Typography variant="h6" component="h3" gutterBottom fontWeight="bold" color="primary.main">
                                <Icon name="Person" className="mr-2 w-5 h-5 inline" />
                                Viajero {index + 1}
                              </Typography>

                              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                                <StyledTextField
                                  label="Número de Documento"
                                  value={traveler.documento}
                                  onChange={(e) => updateTraveler(index, 'documento', e.target.value)}
                                  error={!!validationErrors[`traveler_${index}_documento`]}
                                  helperText={validationErrors[`traveler_${index}_documento`] || "Solo números, mínimo 5 dígitos"}
                                  placeholder="123456789"
                                  fullWidth
                                  inputProps={{ maxLength: 15 }}
                                />

                                <StyledFormControl 
                                  fullWidth 
                                  error={!!validationErrors[`traveler_${index}_genero`]}
                                >
                                  <InputLabel>Género</InputLabel>
                                  <Select
                                    value={traveler.genero}
                                    onChange={(e) => updateTraveler(index, 'genero', e.target.value)}
                                    label="Género"
                                  >
                                    <MenuItem value="M">Masculino</MenuItem>
                                    <MenuItem value="F">Femenino</MenuItem>
                                    <MenuItem value="Otro">Otro</MenuItem>
                                  </Select>
                                  {validationErrors[`traveler_${index}_genero`] && (
                                    <FormHelperText>{validationErrors[`traveler_${index}_genero`]}</FormHelperText>
                                  )}
                                </StyledFormControl>

                                <StyledTextField
                                  label="Nombres"
                                  value={traveler.nombres}
                                  onChange={(e) => updateTraveler(index, 'nombres', e.target.value)}
                                  error={!!validationErrors[`traveler_${index}_nombres`]}
                                  helperText={validationErrors[`traveler_${index}_nombres`] || "Solo letras y espacios"}
                                  placeholder="Juan Carlos"
                                  fullWidth
                                  inputProps={{ maxLength: 50 }}
                                />

                                <StyledTextField
                                  label="Apellidos"
                                  value={traveler.apellidos}
                                  onChange={(e) => updateTraveler(index, 'apellidos', e.target.value)}
                                  error={!!validationErrors[`traveler_${index}_apellidos`]}
                                  helperText={validationErrors[`traveler_${index}_apellidos`] || "Solo letras y espacios"}
                                  placeholder="Pérez García"
                                  fullWidth
                                  inputProps={{ maxLength: 50 }}
                                />

                                <StyledDatePickerField
                                  label="Fecha de Nacimiento"
                                  value={
                                    traveler.fechaNacimiento && traveler.fechaNacimiento.trim() 
                                      ? dayjs(traveler.fechaNacimiento, 'YYYY-MM-DD').isValid()
                                        ? dayjs(traveler.fechaNacimiento, 'YYYY-MM-DD')
                                        : null
                                      : null
                                  }
                                  onChange={(newValue) => updateTraveler(index, 'fechaNacimiento', newValue ? newValue.format('YYYY-MM-DD') : '')}
                                  maxDate={dayjs()}
                                  enableAccessibleFieldDOMStructure={false}
                                  slots={{
                                    textField: (props) => {
                                      // Filtrar todas las props internas del DatePicker que no deben pasar al DOM
                                      const { 
                                        sectionListRef, 
                                        areAllSectionsEmpty,
                                        sectionsContainer,
                                        clearable,
                                        onClear,
                                        ...validProps 
                                      } = props;
                                      return (
                                        <StyledTextField
                                          {...validProps}
                                          error={!!validationErrors[`traveler_${index}_fechaNacimiento`]}
                                          helperText={validationErrors[`traveler_${index}_fechaNacimiento`] || ""}
                                          InputProps={{
                                            ...validProps.InputProps,
                                            endAdornment: (
                                              <InputAdornment position="end">
                                                {validProps.InputProps?.endAdornment}
                                              </InputAdornment>
                                            ),
                                          }}
                                        />
                                      );
                                    }
                                  }}
                                />

                                <StyledTextField
                                  label="Teléfono Móvil"
                                  value={traveler.telefono}
                                  onChange={(e) => updateTraveler(index, 'telefono', e.target.value)}
                                  error={!!validationErrors[`traveler_${index}_telefono`]}
                                  helperText={validationErrors[`traveler_${index}_telefono`] || "Formato: 3001234567"}
                                  placeholder="3001234567"
                                  fullWidth
                                  inputProps={{ maxLength: 10 }}
                                />

                                <Box sx={{ gridColumn: { xs: '1', md: '1 / -1' } }}>
                                  <StyledTextField
                                    label="Correo Electrónico"
                                    type="email"
                                    value={traveler.correo}
                                    onChange={(e) => updateTraveler(index, 'correo', e.target.value)}
                                    error={!!validationErrors[`traveler_${index}_correo`]}
                                    helperText={validationErrors[`traveler_${index}_correo`] || "Se enviará la confirmación de vuelo"}
                                    placeholder="correo@ejemplo.com"
                                    fullWidth
                                    inputProps={{ maxLength: 100 }}
                                  />
                                </Box>

                                <StyledTextField
                                  label="Nombre de Contacto de Emergencia"
                                  value={traveler.nombreContacto}
                                  onChange={(e) => updateTraveler(index, 'nombreContacto', e.target.value)}
                                  error={!!validationErrors[`traveler_${index}_nombreContacto`]}
                                  helperText={validationErrors[`traveler_${index}_nombreContacto`] || "Persona de contacto en caso de emergencia"}
                                  placeholder="María López"
                                  fullWidth
                                  inputProps={{ maxLength: 50 }}
                                />

                                <StyledTextField
                                  label="Teléfono de Contacto"
                                  value={traveler.telefonoContacto}
                                  onChange={(e) => updateTraveler(index, 'telefonoContacto', e.target.value)}
                                  error={!!validationErrors[`traveler_${index}_telefonoContacto`]}
                                  helperText={validationErrors[`traveler_${index}_telefonoContacto`] || "Teléfono del contacto de emergencia"}
                                  placeholder="3009876543"
                                  fullWidth
                                  inputProps={{ maxLength: 10 }}
                                />
                              </Box>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </Box>
                  )}

                  {/* Paso 2: Selección de método de pago o clase */}
                  {currentStep === 2 && (
                    <Box>
                      {/* Selección de clase de vuelo */}
                      <Box sx={{ mb: 5 }}>
                        <Typography variant="h4" component="h2" gutterBottom fontWeight="bold" color="primary.main">
                          <Icon name="Flight" className="mr-2 w-6 h-6 inline" />
                          Seleccione la Clase de Vuelo
                        </Typography>

                        {/* Visualización de la carta seleccionada */}
                        <Box sx={{ mb: 4, mt: 2, height: '370px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', position: 'relative', py: 1 }}>
                          {flightClass && flightClass !== 'economica' && flightClass !== 'primera' ? null : (
                            <>
                              {flightClass ? (
                                <Box
                                  key={flightClass}
                                  sx={{
                                    position: 'relative',
                                    '&::before': {
                                      content: '""',
                                      position: 'absolute',
                                      inset: 0,
                                      borderRadius: '24px',
                                      background: flightClass === 'economica' 
                                        ? 'linear-gradient(45deg, rgba(59, 130, 246, 0.3), rgba(147, 197, 253, 0.3))'
                                        : 'linear-gradient(45deg, rgba(96, 165, 250, 0.3), rgba(34, 211, 238, 0.3))',
                                      filter: 'blur(20px)',
                                      animation: 'pulse 2s ease-in-out infinite'
                                    },
                                    '@keyframes pulse': {
                                      '0%, 100%': { opacity: 0.3, transform: 'scale(1)' },
                                      '50%': { opacity: 0.6, transform: 'scale(1.1)' }
                                    }
                                  }}
                                >
                                  <Card
                                    sx={{
                                      position: 'relative',
                                      width: '280px',
                                      p: 2.5,
                                      borderRadius: '16px',
                                      border: '2px solid white',
                                      background: flightClass === 'economica'
                                        ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(147, 197, 253, 0.05))'
                                        : 'linear-gradient(135deg, rgba(96, 165, 250, 0.1), rgba(34, 211, 238, 0.05))',
                                      backdropFilter: 'blur(20px)',
                                      boxShadow: '0 15px 40px rgba(0,0,0,0.1), 0 0 30px rgba(59,130,246,0.06)',
                                      animation: 'cardFloat 4s ease-in-out infinite'
                                    }}
                                  >
                                    {/* Decoraciones en las esquinas */}
                                    <Box sx={{ position: 'absolute', top: 16, left: 16 }}>
                                      <Icon name="FlightTakeoff" className="w-5 h-5 text-blue-400" />
                                    </Box>
                                    <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
                                      <Icon name="FlightTakeoff" className="w-5 h-5 text-blue-400" />
                                    </Box>
                                    <Box sx={{ position: 'absolute', bottom: 16, left: 16 }}>
                                      <Icon name="Flight" className="w-5 h-5 text-cyan-400" />
                                    </Box>
                                    <Box sx={{ position: 'absolute', bottom: 16, right: 16 }}>
                                      <Icon name="Flight" className="w-5 h-5 text-cyan-400" />
                                    </Box>

                                    {/* Ícono central */}
                                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
                                      <Box
                                        sx={{
                                          p: 1.5,
                                          borderRadius: '50%',
                                          background: flightClass === 'economica'
                                            ? 'linear-gradient(45deg, #3b82f6, #60a5fa)'
                                            : 'linear-gradient(45deg, #60a5fa, #22d3ee)',
                                          animation: 'iconSpin 3s ease-in-out infinite'
                                        }}
                                      >
                                        <Icon 
                                          name={flightClass === 'economica' ? "Flight" : "FlightTakeoff"} 
                                          className="w-6 h-6 text-white" 
                                        />
                                      </Box>
                                    </Box>

                                    {/* Título */}
                                    <Typography variant="body1" component="h3" textAlign="center" mb={1.5} fontWeight="bold" color="primary.main">
                                      {flightClass === 'economica' ? 'Clase Económica' : 'Primera Clase'}
                                    </Typography>

                                    {/* Descripción */}
                                    <Typography variant="body2" color="text.secondary" textAlign="center" mb={1.5}>
                                      {flightClass === 'economica' 
                                        ? 'Asientos estándar, servicio básico de calidad'
                                        : 'Asientos premium, servicio de lujo y comodidades exclusivas'
                                      }
                                    </Typography>

                                    {/* Beneficios principales */}
                                    <Box sx={{ mb: 2 }}>
                                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
                                        {(flightClass === 'economica' 
                                          ? ['Equipaje de mano incluido']
                                          : ['Asientos comodos', 'Atención personalizada']
                                        ).map((benefit, idx) => (
                                          <Box
                                            key={idx}
                                            sx={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: 1,
                                              animation: `benefitSlide 0.4s ease-out ${idx * 0.1}s both`
                                            }}
                                          >
                                            <Icon name="CheckCircle" className="w-4 h-4 text-green-500" />
                                            <Typography variant="body2" color="text.secondary">
                                              {benefit}
                                            </Typography>
                                          </Box>
                                        ))}
                                      </Box>
                                    </Box>

                                    {/* Precio */}
                                    <Box sx={{ textAlign: 'center' }}>
                                      <Typography variant="body2" color="text.secondary" mb={1}>
                                        {flightClass === 'primera' ? 'PRECIO PRIMERA CLASE' : 'PRECIO ECONÓMICO'}
                                      </Typography>
                                      <Typography 
                                        variant="h4" 
                                        fontWeight="bold"
                                        sx={{
                                          background: flightClass === 'economica'
                                            ? 'linear-gradient(45deg, #3b82f6, #60a5fa)'
                                            : 'linear-gradient(45deg, #60a5fa, #22d3ee)',
                                          WebkitBackgroundClip: 'text',
                                          WebkitTextFillColor: 'transparent',
                                          animation: 'priceGlow 1.5s ease-in-out infinite'
                                        }}
                                      >
                                        ${calcularPrecioCarta().toLocaleString('es-CO')}
                                      </Typography>
                                      <Typography variant="body2" color="text.secondary">
                                        {flightClass === 'primera' 
                                          ? `+70% sobre precio base ($${flights.length > 0 ? flights[0].costo.toLocaleString('es-CO') : '0'})`
                                          : 'Precio base por pasajero'
                                        }
                                      </Typography>
                                    </Box>
                                  </Card>
                                </Box>
                              ) : (
                                <Box
                                  sx={{
                                    width: '240px',
                                    height: '200px',
                                    borderRadius: '20px',
                                    border: '3px dashed',
                                    borderColor: 'rgba(59, 130, 246, 0.3)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    animation: 'placeholderSpin 20s linear infinite'
                                  }}
                                >
                                  <Box sx={{ textAlign: 'center' }}>
                                    <Icon name="FlightTakeoff" className="w-12 h-12 text-blue-300 mx-auto mb-3 opacity-50" />
                                    <Typography variant="body2" color="text.secondary">
                                      Selecciona una clase
                                    </Typography>
                                    <Typography variant="caption" color="text.disabled">
                                      para ver tu carta
                                    </Typography>
                                  </Box>
                                </Box>
                              )}
                            </>
                          )}
                        </Box>

                        {/* Indicador de carga para disponibilidad */}
                        {loadingSeatAvailability && (
                          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <Box sx={{ textAlign: 'center' }}>
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                              <Typography variant="body2" color="text.secondary">
                                Verificando disponibilidad de asientos...
                              </Typography>
                            </Box>
                          </Box>
                        )}
                        
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 5, mt: 4, maxWidth: '800px', mx: 'auto', px: 4 }}>
                          {/* Tarjeta Clase Económica */}
                          {(() => {
                            const economyAvailability = canSelectClass('economica');
                            const isDisabled = !economyAvailability.allowed;
                            
                            return (
                              <Card
                                onClick={() => !isDisabled && applyClassToAll('economica')}
                                sx={{
                                  p: 4,
                                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                                  border: 2,
                                  borderColor: flightClass === 'economica' ? 'primary.main' : isDisabled ? 'grey.300' : 'grey.300',
                                  backgroundColor: isDisabled 
                                    ? 'grey.200'
                                    : flightClass === 'economica' ? 'primary.50' : 'grey.50',
                                  opacity: isDisabled ? 0.6 : 1,
                                  transition: 'all 0.3s ease-in-out',
                                  borderRadius: '16px',
                                  position: 'relative',
                                  overflow: 'hidden',
                                  minHeight: '160px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  '&:hover': !isDisabled ? {
                                    borderColor: flightClass === 'economica' ? 'primary.dark' : 'grey.400',
                                    backgroundColor: flightClass === 'economica' ? 'primary.100' : 'grey.100',
                                    transform: 'translateY(-4px) scale(1.02)',
                                    boxShadow: flightClass === 'economica' 
                                      ? '0 20px 40px rgba(59, 130, 246, 0.3)' 
                                      : '0 10px 30px rgba(0,0,0,0.1)'
                                  } : {},
                                  ...(flightClass === 'economica' && !isDisabled && {
                                    '&::before': {
                                      content: '""',
                                      position: 'absolute',
                                      inset: 0,
                                      background: 'linear-gradient(45deg, rgba(59, 130, 246, 0.1), transparent)',
                                      animation: 'shimmer 2s ease-in-out infinite'
                                    },
                                    '@keyframes shimmer': {
                                      '0%': { opacity: 0 },
                                      '50%': { opacity: 1 },
                                      '100%': { opacity: 0 }
                                    }
                                  })
                                }}
                              >
                                {/* Indicador de agotado */}
                                {isDisabled && (
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      top: 8,
                                      right: 8,
                                      width: 32,
                                      height: 32,
                                      borderRadius: '50%',
                                      backgroundColor: 'error.main',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    <Icon name="Close" className="w-4 h-4 text-white" />
                                  </Box>
                                )}
                                
                                {/* Indicador de selección animado */}
                                {flightClass === 'economica' && !isDisabled && (
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      top: 12,
                                      right: 12,
                                      width: 28,
                                      height: 28,
                                      borderRadius: '50%',
                                      background: 'linear-gradient(45deg, #3b82f6, #60a5fa)',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      animation: 'checkmark 0.6s ease-out'
                                    }}
                                  >
                                    <Icon name="CheckCircle" className="w-4 h-4 text-white" />
                                  </Box>
                                )}

                                <Box
                                  sx={{
                                    p: 1.5,
                                    borderRadius: '50%',
                                    background: isDisabled 
                                      ? 'linear-gradient(45deg, #9ca3af, #d1d5db)'
                                      : 'linear-gradient(45deg, #3b82f6, #60a5fa)',
                                    mb: 2
                                  }}
                                >
                                  <Icon name="Flight" className="w-6 h-6 text-white" />
                                </Box>
                                <Typography variant="h6" fontWeight="bold" color={isDisabled ? "text.disabled" : "primary.main"} textAlign="center" sx={{ mb: 1 }}>
                                  Clase Económica
                                </Typography>
                                {isDisabled ? (
                                  <Typography variant="caption" color="error.main" sx={{ fontWeight: 'bold', textAlign: 'center' }}>
                                    Asientos agotados
                                  </Typography>
                                ) : (
                                  !loadingSeatAvailability && (
                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem', textAlign: 'center' }}>
                                      {Object.entries(seatAvailability).map(([flightId, availability]) => {
                                        const flight = flights.find(f => f.idVuelo === parseInt(flightId));
                                        return flight ? `${flight.codigoVuelo}: ${availability.economy} disponibles` : null;
                                      }).filter(Boolean).join(' | ')}
                                    </Typography>
                                  )
                                )}
                              </Card>
                            );
                          })()}

                          {/* Tarjeta Primera Clase */}
                          {(() => {
                            const premiumAvailability = canSelectClass('primera');
                            const isDisabled = !premiumAvailability.allowed;
                            
                            return (
                              <Card
                                onClick={() => !isDisabled && applyClassToAll('primera')}
                                sx={{
                                  p: 4,
                                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                                  border: 2,
                                  borderColor: flightClass === 'primera' ? 'primary.main' : isDisabled ? 'grey.300' : 'grey.300',
                                  backgroundColor: isDisabled 
                                    ? 'grey.200'
                                    : flightClass === 'primera' ? 'primary.50' : 'grey.50',
                                  opacity: isDisabled ? 0.6 : 1,
                                  transition: 'all 0.3s ease-in-out',
                                  borderRadius: '16px',
                                  position: 'relative',
                                  overflow: 'hidden',
                                  minHeight: '160px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  '&:hover': !isDisabled ? {
                                    borderColor: flightClass === 'primera' ? 'primary.dark' : 'grey.400',
                                    backgroundColor: flightClass === 'primera' ? 'primary.100' : 'grey.100',
                                    transform: 'translateY(-4px) scale(1.02)',
                                    boxShadow: flightClass === 'primera' 
                                      ? '0 20px 40px rgba(96, 165, 250, 0.3)' 
                                      : '0 10px 30px rgba(0,0,0,0.1)'
                                  } : {},
                                  ...(flightClass === 'primera' && !isDisabled && {
                                    '&::before': {
                                      content: '""',
                                      position: 'absolute',
                                      inset: 0,
                                      background: 'linear-gradient(45deg, rgba(96, 165, 250, 0.1), rgba(34, 211, 238, 0.1))',
                                      animation: 'shimmer 2s ease-in-out infinite'
                                    }
                                  })
                                }}
                              >
                                {/* Indicador de agotado */}
                                {isDisabled && (
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      top: 8,
                                      right: 8,
                                      width: 32,
                                      height: 32,
                                      borderRadius: '50%',
                                      backgroundColor: 'error.main',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    <Icon name="Close" className="w-4 h-4 text-white" />
                                  </Box>
                                )}
                                
                                {/* Indicador de selección animado */}
                                {flightClass === 'primera' && !isDisabled && (
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      top: 12,
                                      right: 12,
                                      width: 28,
                                      height: 28,
                                      borderRadius: '50%',
                                      background: 'linear-gradient(45deg, #60a5fa, #22d3ee)',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      animation: 'checkmark 0.6s ease-out'
                                    }}
                                  >
                                    <Icon name="CheckCircle" className="w-4 h-4 text-white" />
                                  </Box>
                                )}

                                <Box
                                  sx={{
                                    p: 1.5,
                                    borderRadius: '50%',
                                    background: isDisabled 
                                      ? 'linear-gradient(45deg, #9ca3af, #d1d5db)'
                                      : 'linear-gradient(45deg, #60a5fa, #22d3ee)',
                                    mb: 2
                                  }}
                                >
                                  <Icon name="FlightTakeoff" className="w-6 h-6 text-white" />
                                </Box>
                                <Typography variant="h6" fontWeight="bold" color={isDisabled ? "text.disabled" : "primary.main"} textAlign="center" sx={{ mb: 1 }}>
                                  Primera Clase
                                </Typography>
                                {isDisabled ? (
                                  <Typography variant="caption" color="error.main" sx={{ fontWeight: 'bold', textAlign: 'center' }}>
                                    Asientos agotados
                                  </Typography>
                                ) : (
                                  !loadingSeatAvailability && (
                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem', textAlign: 'center' }}>
                                      {Object.entries(seatAvailability).map(([flightId, availability]) => {
                                        const flight = flights.find(f => f.idVuelo === parseInt(flightId));
                                        return flight ? `${flight.codigoVuelo}: ${availability.premium} disponibles` : null;
                                      }).filter(Boolean).join(' | ')}
                                    </Typography>
                                  )
                                )}
                              </Card>
                            );
                          })()}
                        </Box>

                        {/* CSS para las animaciones */}
                        <style jsx>{`
                          @keyframes cardFloat {
                            0%, 100% { transform: rotateY(0deg) rotateZ(0deg); }
                            25% { transform: rotateY(2deg) rotateZ(0.5deg); }
                            50% { transform: rotateY(0deg) rotateZ(-0.5deg); }
                            75% { transform: rotateY(-2deg) rotateZ(0.5deg); }
                          }
                          @keyframes iconSpin {
                            0%, 100% { transform: rotate(0deg) scale(1); }
                            25% { transform: rotate(5deg) scale(1.05); }
                            50% { transform: rotate(0deg) scale(1.1); }
                            75% { transform: rotate(-5deg) scale(1.05); }
                          }
                          @keyframes priceGlow {
                            0%, 100% { transform: scale(1); }
                            50% { transform: scale(1.05); }
                          }
                          @keyframes placeholderSpin {
                            0% { transform: rotate(0deg); }
                            100% { transform: rotate(360deg); }
                          }
                          @keyframes checkmark {
                            0% { transform: scale(0) rotate(-180deg); opacity: 0; }
                            50% { transform: scale(1.2) rotate(0deg); opacity: 1; }
                            100% { transform: scale(1) rotate(0deg); opacity: 1; }
                          }
                          @keyframes iconBounce {
                            0% { transform: scale(1) rotate(0deg); }
                            50% { transform: scale(1.2) rotate(180deg); }
                            100% { transform: scale(1) rotate(360deg); }
                          }
                          @keyframes benefitSlide {
                            0% { opacity: 0; transform: translateX(-20px); }
                            100% { opacity: 1; transform: translateX(0); }
                          }
                        `}</style>

                        {/* Selección de clase para viajeros individuales */}
                        <Box sx={{ mt: 6 }}>
                          <Typography variant="h5" component="h3" gutterBottom fontWeight="bold" color="primary.main">
                            <Icon name="Person" className="mr-2 w-6 h-6 inline" />
                            Asignar Clase por Viajero
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            Seleccione la clase de asiento para cada viajero individualmente
                          </Typography>
                          
                          {/* Controles globales */}
                          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                            {(() => {
                              const economyAvailability = canSelectClass('economica');
                              const premiumAvailability = canSelectClass('primera');
                              
                              return (
                                <>
                                  <button
                                    onClick={() => applyClassToAll('economica')}
                                    disabled={!economyAvailability.allowed}
                                    className={cn(
                                      "py-3 px-5 bg-gradient-to-r from-blue-600 to-blue-700",
                                      "hover:from-blue-700 hover:to-blue-800",
                                      "text-white font-semibold rounded-xl",
                                      "transition-all duration-300 shadow-lg hover:shadow-xl",
                                      "hover:scale-105 active:scale-95",
                                      "flex items-center gap-2 text-sm",
                                      "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
                                      "disabled:bg-gray-400 disabled:shadow-none"
                                    )}
                                    title={!economyAvailability.allowed ? economyAvailability.message : ""}
                                  >
                                    <Icon name="Flight" className="w-4 h-4" />
                                    {!economyAvailability.allowed ? "Económica Agotada" : "Aplicar Económica a Todos"}
                                  </button>
                                  <button
                                    onClick={() => applyClassToAll('primera')}
                                    disabled={!premiumAvailability.allowed}
                                    className={cn(
                                      "py-3 px-5 bg-gradient-to-r from-purple-600 to-blue-600",
                                      "hover:from-purple-700 hover:to-blue-700",
                                      "text-white font-semibold rounded-xl",
                                      "transition-all duration-300 shadow-lg hover:shadow-xl",
                                      "hover:scale-105 active:scale-95",
                                      "flex items-center gap-2 text-sm",
                                      "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
                                      "disabled:bg-gray-400 disabled:shadow-none"
                                    )}
                                    title={!premiumAvailability.allowed ? premiumAvailability.message : ""}
                                  >
                                    <Icon name="FlightTakeoff" className="w-4 h-4" />
                                    {!premiumAvailability.allowed ? "Primera Agotada" : "Aplicar Primera a Todos"}
                                  </button>
                                </>
                              );
                            })()}
                          </Box>

                          {/* Lista de viajeros con selección de clase */}
                          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                            {travelers.map((traveler, index) => (
                              <Card 
                                key={index} 
                                variant="outlined" 
                                sx={{ 
                                  p: 2, 
                                  borderRadius: '12px',
                                  border: '2px solid',
                                  borderColor: getTravelerClass(index) === 'primera' ? 'purple.200' : 'blue.200',
                                  backgroundColor: getTravelerClass(index) === 'primera' ? 'purple.50' : 'blue.50',
                                  transition: 'all 0.3s ease'
                                }}
                              >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                  <Typography variant="body1" fontWeight="bold" color="primary.main">
                                    <Icon name="Person" className="mr-2 w-4 h-4 inline" />
                                    Viajero {index + 1}
                                  </Typography>
                                  <Chip
                                    label={getTravelerClass(index) === 'economica' ? 'Económica' : 'Primera (+70%)'}
                                    color={getTravelerClass(index) === 'economica' ? 'primary' : 'secondary'}
                                    size="small"
                                    sx={{ fontWeight: 600 }}
                                  />
                                </Box>
                                
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                  {traveler.nombres || `Viajero ${index + 1}`} {traveler.apellidos}
                                </Typography>
                                
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                  <button
                                    onClick={() => updateTravelerClass(index, 'economica')}
                                    className={cn(
                                      "flex-1 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-1.5",
                                      "hover:scale-105 active:scale-95",
                                      getTravelerClass(index) === 'economica'
                                        ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg hover:shadow-xl"
                                        : "bg-blue-100 text-blue-700 hover:bg-blue-200 shadow-sm hover:shadow-md"
                                    )}
                                  >
                                    <Icon name="Flight" className="w-4 h-4" />
                                    Económica
                                  </button>
                                  <button
                                    onClick={() => updateTravelerClass(index, 'primera')}
                                    className={cn(
                                      "flex-1 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-1.5",
                                      "hover:scale-105 active:scale-95",
                                      getTravelerClass(index) === 'primera'
                                        ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg hover:shadow-xl"
                                        : "bg-purple-100 text-purple-700 hover:bg-purple-200 shadow-sm hover:shadow-md"
                                    )}
                                  >
                                    <Icon name="FlightTakeoff" className="w-4 h-4" />
                                    Primera
                                  </button>
                                </Box>
                              </Card>
                            ))}
                          </Box>
                        </Box>
                      </Box>

                      {/* Selección de método de pago (solo para compra) */}
                      {transactionType === 'compra' && (
                        <Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h4" component="h2" fontWeight="bold" color="primary.main">
                              <Icon name="ShoppingCart" className="mr-2 w-6 h-6 inline" />
                              Método de Pago
                            </Typography>
                            {cards.length > 0 && (
                              <button
                                onClick={reloadCards}
                                disabled={loadingCards}
                                className={cn(
                                  "px-4 py-2.5 bg-gradient-to-r from-blue-100 to-cyan-100",
                                  "hover:from-blue-200 hover:to-cyan-200",
                                  "text-blue-700 font-semibold rounded-xl",
                                  "transition-all duration-300 shadow-sm hover:shadow-md",
                                  "hover:scale-105 active:scale-95",
                                  "flex items-center gap-2",
                                  "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                )}
                              >
                                <Icon name="CompareArrows" className={cn("w-4 h-4", loadingCards && "animate-spin")} />
                                {loadingCards ? "Actualizando..." : "Actualizar"}
                              </button>
                            )}
                          </Box>
                          
                          {cards.length > 0 ? (
                            <Box sx={{ mt: 3 }}>
                              {cards.map((card) => {
                                const totalCost = calcularTotal(); // Usar la nueva función
                                const saldoActual = card.saldo || 0;
                                const saldoInsuficiente = saldoActual < totalCost;
                                
                                return (
                                  <Card
                                    key={card.idmetodo}
                                    onClick={() => setSelectedCard(card.idmetodo)}
                                    sx={{
                                      p: 3,
                                      mb: 2,
                                      cursor: 'pointer',
                                      border: 2,
                                      borderColor: selectedCard === card.idmetodo 
                                        ? 'primary.main' 
                                        : saldoInsuficiente 
                                        ? 'error.main' 
                                        : 'grey.300',
                                      backgroundColor: selectedCard === card.idmetodo 
                                        ? 'primary.50' 
                                        : saldoInsuficiente 
                                        ? 'error.50' 
                                        : 'background.paper',
                                      transition: 'all 0.2s ease-in-out',
                                      borderRadius: '16px',
                                      opacity: saldoInsuficiente ? 0.8 : 1,
                                      '&:hover': {
                                        borderColor: selectedCard === card.idmetodo 
                                          ? 'primary.dark' 
                                          : saldoInsuficiente 
                                          ? 'error.dark' 
                                          : 'grey.400',
                                        backgroundColor: selectedCard === card.idmetodo 
                                          ? 'primary.100' 
                                          : saldoInsuficiente 
                                          ? 'error.100' 
                                          : 'grey.50',
                                        transform: 'translateY(-1px)',
                                        boxShadow: 3
                                      }
                                    }}
                                  >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <Box sx={{ flex: 1 }}>
                                        <Typography variant="h6" fontWeight="bold" color="primary.main">
                                          {card.nombre_tarjeta}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                          •••• {card.numerotarjeta.slice(-4)}
                                        </Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                          <Chip
                                            label={`Saldo: $${saldoActual.toLocaleString('es-CO') || '0'}`}
                                            color={saldoInsuficiente ? 'error' : saldoActual > 0 ? 'success' : 'warning'}
                                            size="small"
                                            sx={{ fontWeight: 600 }}
                                          />
                                          {saldoInsuficiente && (
                                            <Chip
                                              label={`Falta: $${(totalCost - saldoActual).toLocaleString('es-CO')}`}
                                              color="error"
                                              variant="outlined"
                                              size="small"
                                              sx={{ fontWeight: 600 }}
                                            />
                                          )}
                                        </Box>
                                        {saldoInsuficiente && (
                                          <Typography variant="caption" color="error.main" sx={{ display: 'block', mt: 0.5 }}>
                                            Saldo insuficiente para esta compra
                                          </Typography>
                                        )}
                                      </Box>
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            router.push(`/agregar-saldo?tarjeta=${card.idmetodo}`);
                                          }}
                                          className={cn(
                                            "px-3 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600",
                                            "hover:from-green-700 hover:to-emerald-700",
                                            "text-white font-semibold rounded-xl",
                                            "transition-all duration-300 shadow-sm hover:shadow-md",
                                            "hover:scale-105 active:scale-95",
                                            "flex items-center gap-1.5 text-sm"
                                          )}
                                        >
                                          <Icon name="Add" className="w-4 h-4" />
                                          Saldo
                                        </button>
                                        {selectedCard === card.idmetodo && (
                                          <Icon name="CheckCircle" className="text-blue-600 w-8 h-8" />
                                        )}
                                      </Box>
                                    </Box>
                                  </Card>
                                );
                              })}

                              <Card
                                onClick={() => router.push('/tarjetas')}
                                sx={{
                                  p: 3,
                                  border: 2,
                                  borderStyle: 'dashed',
                                  borderColor: 'grey.300',
                                  backgroundColor: 'background.paper',
                                  cursor: 'pointer',
                                  borderRadius: '16px',
                                  textAlign: 'center',
                                  transition: 'all 0.2s ease-in-out',
                                  '&:hover': {
                                    borderColor: 'primary.main',
                                    backgroundColor: 'primary.50'
                                  }
                                }}
                              >
                                <Icon name="Add" className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                                <Typography variant="body1" fontWeight="medium" color="primary.main">
                                  Agregar nueva tarjeta
                                </Typography>
                              </Card>
                            </Box>
                          ) : (
                            <Box sx={{ textAlign: 'center', py: 5 }}>
                              <Icon name="Alert" className="w-20 h-20 mx-auto mb-3 text-gray-400" />
                              <Typography variant="h6" color="text.secondary" gutterBottom>
                                No tienes tarjetas registradas
                              </Typography>
                              <button
                                onClick={() => router.push('/tarjetas')}
                                className={cn(
                                  "py-4 px-6 bg-gradient-to-r from-blue-600 to-blue-700",
                                  "hover:from-blue-700 hover:to-blue-800",
                                  "text-white font-bold rounded-xl",
                                  "transition-all duration-300 shadow-lg hover:shadow-xl",
                                  "hover:scale-105 active:scale-95",
                                  "flex items-center justify-center gap-2"
                                )}
                              >
                                <Icon name="Add" className="w-5 h-5" />
                                Agregar tarjeta
                              </button>
                            </Box>
                          )}

                          {/* Resumen de saldo total (solo si hay tarjetas) */}
                          {cards.length > 0 && (
                            <Box sx={{ mt: 3, p: 3, backgroundColor: 'grey.50', borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
                              <Typography variant="h6" gutterBottom fontWeight="bold" color="text.primary">
                                <Icon name="AttachMoney" className="mr-2 w-5 h-5 inline" />
                                Resumen Financiero
                              </Typography>
                              
                              {(() => {
                                const totalCost = calcularTotal(); // Usar la nueva función
                                
                                // Obtener saldo de la tarjeta seleccionada (o 0 si no hay selección)
                                const selectedCardData = selectedCard ? cards.find(c => c.idmetodo === selectedCard) : null;
                                const saldoDisponible = selectedCardData ? (selectedCardData.saldo || 0) : 0;
                                const saldoInsuficiente = selectedCard ? saldoDisponible < totalCost : true;
                                const difference = totalCost - saldoDisponible;
                                
                                return (
                                  <>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                      <Typography variant="body2" color="text.secondary">
                                        Total a pagar:
                                      </Typography>
                                      <Typography variant="body2" fontWeight="bold" color="primary.main">
                                        ${totalCost.toLocaleString('es-CO')}
                                      </Typography>
                                    </Box>
                                    
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                      <Typography variant="body2" color="text.secondary">
                                        {selectedCard ? 'Saldo de tarjeta seleccionada:' : 'Seleccione una tarjeta:'}
                                      </Typography>
                                      <Typography variant="body2" fontWeight="bold" color={!selectedCard ? "warning.main" : saldoInsuficiente ? "error.main" : "success.main"}>
                                        {selectedCard ? `$${saldoDisponible.toLocaleString('es-CO')}` : 'N/A'}
                                      </Typography>
                                    </Box>
                                    
                                    {!selectedCard ? (
                                      <Alert severity="info" sx={{ mb: 2, borderRadius: '8px' }}>
                                        <Typography variant="body2" fontWeight="bold">
                                          Seleccione un método de pago
                                        </Typography>
                                        <Typography variant="caption">
                                          Elija una tarjeta para continuar con la compra.
                                        </Typography>
                                      </Alert>
                                    ) : saldoInsuficiente ? (
                                      <Alert severity="warning" sx={{ mb: 2, borderRadius: '8px' }}>
                                        <Typography variant="body2" fontWeight="bold">
                                          Saldo insuficiente
                                        </Typography>
                                        <Typography variant="caption">
                                          Necesita agregar ${difference.toLocaleString('es-CO')} más a esta tarjeta para completar la compra.
                                        </Typography>
                                      </Alert>
                                    ) : (
                                      <Alert severity="success" sx={{ mb: 2, borderRadius: '8px' }}>
                                        <Typography variant="body2" fontWeight="bold">
                                          Saldo suficiente
                                        </Typography>
                                        <Typography variant="caption">
                                          Puede proceder con la compra.
                                        </Typography>
                                      </Alert>
                                    )}
                                  </>
                                );
                              })()}
                            </Box>
                          )}
                        </Box>
                      )}
                    </Box>
                  )}

                  {/* Paso 3: Confirmación */}
                  {currentStep === 3 && (
                    <Box>
                      <Typography variant="h4" component="h2" gutterBottom fontWeight="bold" color="primary.main">
                        <Icon name="CheckCircle" className="mr-2 w-6 h-6 inline" />
                        Confirmar {transactionType === 'compra' ? 'Compra' : 'Reserva'}
                      </Typography>

                      {/* Resumen de viajeros con clases */}
                      <Box sx={{ mb: 4 }}>
                        <Typography variant="h6" gutterBottom fontWeight="bold" color="text.primary">
                          <Icon name="Person" className="mr-2 w-5 h-5 inline" />
                          Viajeros ({travelers.length})
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                          {travelers.map((traveler, index) => (
                            <Card key={index} variant="outlined" sx={{ p: 2, backgroundColor: 'grey.50', borderRadius: '12px' }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                  <Typography variant="body1" fontWeight="medium" color="primary.main">
                                    {traveler.nombres} {traveler.apellidos}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {traveler.documento} • {traveler.correo}
                                  </Typography>
                                </Box>
                                <Chip
                                  label={getTravelerClass(index) === 'economica' ? 'Económica' : 'Primera (+70%)'}
                                  color={getTravelerClass(index) === 'economica' ? 'primary' : 'secondary'}
                                  size="small"
                                  sx={{ fontWeight: 600 }}
                                />
                              </Box>
                            </Card>
                          ))}
                        </Box>
                      </Box>

                      {/* Resumen de clases por vuelo */}
                      <Box sx={{ mb: 4 }}>
                        <Typography variant="h6" gutterBottom fontWeight="bold" color="text.primary">
                          <Icon name="Flight" className="mr-2 w-5 h-5 inline" />
                          Desglose por Vuelo
                        </Typography>
                        {flights.map((flight, index) => {
                          const passengers = passengerCounts[flight.idVuelo] || flight.passengers;
                          const costoTotal = calcularCostoVuelo(flight, index);
                          
                          return (
                            <Card key={index} variant="outlined" sx={{ p: 2, mb: 1.5, backgroundColor: 'grey.50', borderRadius: '12px' }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                  <Typography variant="body1" fontWeight="medium" color="primary.main">
                                    {flight.origen} → {flight.destino}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {passengers} pasajero{passengers > 1 ? 's' : ''} • Clases mixtas
                                  </Typography>
                                </Box>
                                <Typography variant="h6" fontWeight="bold" color="primary.main">
                                  ${costoTotal.toLocaleString('es-CO')}
                                </Typography>
                              </Box>
                            </Card>
                          );
                        })}
                      </Box>

                      {/* Método de pago (solo compra) */}
                      {transactionType === 'compra' && selectedCard && (
                        <Box sx={{ mb: 4 }}>
                          <Typography variant="h6" gutterBottom fontWeight="bold" color="text.primary">
                            <Icon name="ShoppingCart" className="mr-2 w-5 h-5 inline" />
                            Método de Pago
                          </Typography>
                          {cards.find(c => c.idmetodo === selectedCard) && (
                            <Card variant="outlined" sx={{ p: 2, backgroundColor: 'grey.50', borderRadius: '12px' }}>
                              <Typography variant="body1" fontWeight="medium" color="primary.main">
                                {cards.find(c => c.idmetodo === selectedCard)?.nombre_tarjeta}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                •••• {cards.find(c => c.idmetodo === selectedCard)?.numerotarjeta.slice(-4)}
                              </Typography>
                            </Card>
                          )}
                        </Box>
                      )}

                      {/* Advertencia de reserva */}
                      {transactionType === 'reserva' && (
                        <Alert
                          severity="warning"
                          icon={<Icon name="Alert" className="w-6 h-6" />}
                          sx={{
                            mb: 4,
                            borderRadius: '12px',
                            backgroundColor: 'warning.50',
                            border: 1,
                            borderColor: 'warning.200'
                          }}
                        >
                          <Typography variant="body1" fontWeight="bold" gutterBottom>
                            Importante sobre la reserva
                          </Typography>
                          <Typography variant="body2">
                            Su reserva será válida por 24 horas. Después de este tiempo, 
                            si no se confirma el pago, la reserva será cancelada automáticamente.
                          </Typography>
                        </Alert>
                      )}
                    </Box>
                  )}

                  {/* Botones de navegación */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 6, pt: 3, borderTop: 1, borderColor: 'grey.200' }}>
                    <button
                      onClick={prevStep}
                      disabled={currentStep === 1}
                      className={cn(
                        "py-4 px-6 bg-gradient-to-r from-slate-600 to-slate-700",
                        "hover:from-slate-700 hover:to-slate-800",
                        "text-white font-bold rounded-xl",
                        "transition-all duration-300 shadow-lg hover:shadow-xl",
                        "hover:scale-105 active:scale-95",
                        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
                        "flex items-center gap-2"
                      )}
                    >
                      <Icon name="ArrowBack" className="w-5 h-5" />
                      Anterior
                    </button>

                    {currentStep < 3 ? (
                      <button
                        onClick={nextStep}
                        disabled={(() => {
                          if (currentStep === 2 && transactionType === 'compra' && selectedCard) {
                            const selectedCardData = cards.find(c => c.idmetodo === selectedCard);
                            if (selectedCardData) {
                              const totalCost = calcularTotal(); // Usar la nueva función
                              return (selectedCardData.saldo || 0) < totalCost;
                            }
                          }
                          return false;
                        })()}
                        className={cn(
                          "py-4 px-6 bg-gradient-to-r from-blue-600 to-blue-700",
                          "hover:from-blue-700 hover:to-blue-800",
                          "text-white font-bold rounded-xl",
                          "transition-all duration-300 shadow-lg hover:shadow-xl",
                          "hover:scale-105 active:scale-95",
                          "flex items-center gap-2",
                          "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        )}
                      >
                        Continuar
                        <Icon name="ArrowRight" className="w-5 h-5" />
                      </button>
                    ) : (
                      <button
                        onClick={processTransaction}
                        disabled={processing}
                        className={cn(
                          "py-4 px-6",
                          "flex items-center justify-center gap-2",
                          "text-white font-bold rounded-xl",
                          "transition-all duration-300 shadow-lg hover:shadow-xl",
                          "hover:scale-105 active:scale-95",
                          !processing ? "bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800" : "bg-gray-400 cursor-not-allowed hover:scale-100"
                        )}
                      >
                        {processing ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            Procesando...
                          </>
                        ) : (
                          <>
                            <Icon name="CheckCircle" className="w-5 h-5" />
                            Confirmar {transactionType === 'compra' ? 'Compra' : 'Reserva'}
                          </>
                        )}
                      </button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </div>

            {/* Resumen del pedido */}
            <div className="lg:col-span-1">
              <Card 
                elevation={12}
                sx={{ 
                  borderRadius: '24px',
                  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 197, 253, 0.05) 100%)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  position: 'sticky',
                  top: '2rem'
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h5" component="h3" gutterBottom fontWeight="bold" color="primary.main">
                    <Icon name="ShoppingCart" className="mr-2 w-6 h-6 inline" />
                    Resumen del Pedido
                  </Typography>

                  {/* Vuelos */}
                  <Box sx={{ mb: 4 }}>
                    {flights.map((flight, index) => (
                      <Card 
                        key={index} 
                        variant="outlined"
                        sx={{ 
                          mb: 2,
                          borderRadius: '12px',
                          backgroundColor: 'background.paper',
                          border: '1px solid',
                          borderColor: 'divider',
                          '&:last-child': { mb: 0 }
                        }}
                      >
                        <CardContent sx={{ p: 2.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Icon name="Flight" className="w-5 h-5 text-blue-600 mr-2" />
                            <Typography variant="body1" fontWeight="bold" color="primary.main">
                              {flight.origen} → {flight.destino}
                            </Typography>
                          </Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {flight.passengers} pasajero{flight.passengers > 1 ? 's' : ''}
                          </Typography>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
                            <Box>
                              <Chip
                                label={`${flight.passengers} pasajero${flight.passengers > 1 ? 's' : ''}`}
                                size="small"
                                variant="outlined"
                                sx={{ fontSize: '12px', mb: 0.5 }}
                              />
                              <Typography variant="caption" display="block" color="text.secondary">
                                Incluye clases seleccionadas
                              </Typography>
                            </Box>
                            <Typography variant="h6" fontWeight="bold" color="primary.main">
                              ${calcularCostoVuelo(flight, index).toLocaleString('es-CO')}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    ))}
                  </Box>

                  {/* Total */}
                  <Card
                    sx={{
                      background: 'linear-gradient(45deg, #2563eb 30%, #3b82f6 90%)',
                      color: 'white',
                      borderRadius: '16px',
                      mb: 3
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="h6" fontWeight="bold">
                          Total a Pagar
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">
                          ${calcularTotal().toLocaleString('es-CO')}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        COP (Pesos Colombianos)
                      </Typography>
                      {transactionType === 'reserva' && (
                        <Typography variant="caption" sx={{ mt: 1, display: 'block', opacity: 0.8 }}>
                          * No se realizará ningún cargo. La reserva es gratuita por 24 horas.
                        </Typography>
                      )}
                    </CardContent>
                  </Card>

                  {/* Beneficios */}
                  <Box>
                    <Typography variant="h6" gutterBottom fontWeight="bold" color="primary.main">
                      <Icon name="CheckCircle" className="mr-2 w-5 h-5 inline" />
                      Incluido en tu {transactionType === 'compra' ? 'compra' : 'reserva'}
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Icon name="CheckCircle" className="w-5 h-5 text-green-600 flex-shrink-0" />
                        <Typography variant="body2" color="text.secondary">
                          Asientos asignados automáticamente
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Icon name="CheckCircle" className="w-5 h-5 text-green-600 flex-shrink-0" />
                        <Typography variant="body2" color="text.secondary">
                          Código de confirmación por email
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Icon name="CheckCircle" className="w-5 h-5 text-green-600 flex-shrink-0" />
                        <Typography variant="body2" color="text.secondary">
                          Check-in disponible 24h antes
                        </Typography>
                      </Box>
                      {transactionType === 'compra' && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Icon name="CheckCircle" className="w-5 h-5 text-green-600 flex-shrink-0" />
                          <Typography variant="body2" color="text.secondary">
                            Cancelación hasta 1h antes del vuelo
                          </Typography>
                        </Box>
                      )}
                      {transactionType === 'reserva' && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Icon name="CheckCircle" className="w-5 h-5 text-green-600 flex-shrink-0" />
                          <Typography variant="body2" color="text.secondary">
                            Cancelación gratuita en 24h
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600 font-medium">Cargando...</p>
        </div>
      </div>
    }>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <CheckoutContent />
      </LocalizationProvider>
    </Suspense>
  );
}
