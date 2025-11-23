"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../src/contexts/AuthContext";
import { apiService } from "../../../src/services/api";
import { getTimezoneForCity } from "../../../src/services/timezoneService";
import {
  TextField,
  InputAdornment,
  Chip,
} from "@mui/material";
import { Icon } from "../../../src/components";
import { TailwindStyles, cn } from "../../../src/styles/tailwind-components";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import advancedFormat from "dayjs/plugin/advancedFormat";

// Extensiones de Day.js para manejo de zonas horarias
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(advancedFormat);

// Interface para vuelos de gestión (estructura real de la BD)
interface AdminFlight {
  id: string;
  codigovuelo: string;
  origen: string;
  destino: string;
  fechasalida: string;
  horasalida: string;
  fechallegada: string;
  horallegada: string;
  duracion: string;
  costo: number;
  precio_original?: number; // Nuevo campo desde la BD
  tipo: string;
  estado: string;
  asientostotales?: number;
  asientosdisponibles?: number;
}

export default function ManageFlightsPage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [flights, setFlights] = useState<AdminFlight[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<AdminFlight | null>(null);
  const [searchCode, setSearchCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingPrice, setEditingPrice] = useState(false);
  const [newPrice, setNewPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Funciones auxiliares para convertir horarios UTC a locales
  const getDepartureTimeLocal = (flight: AdminFlight): string => {
    try {
      const originTz = getTimezoneForCity(flight.origen);
      if (!originTz) return flight.horasalida;

      // Los datos en la BD están en UTC, convertir a hora local del origen
      const utcDateTime = dayjs.utc(`${flight.fechasalida} ${flight.horasalida}`);
      const localDateTime = utcDateTime.tz(originTz);
      
      return localDateTime.format("HH:mm");
    } catch (error) {
      console.error("Error convirtiendo hora de salida:", error);
      return flight.horasalida;
    }
  };

  const getArrivalTimeLocal = (flight: AdminFlight): string => {
    try {
      const destTz = getTimezoneForCity(flight.destino);
      if (!destTz) return flight.horallegada;

      // Los datos en la BD están en UTC, convertir a hora local del destino
      const utcDateTime = dayjs.utc(`${flight.fechallegada} ${flight.horallegada}`);
      const localDateTime = utcDateTime.tz(destTz);
      
      return localDateTime.format("HH:mm");
    } catch (error) {
      console.error("Error convirtiendo hora de llegada:", error);
      return flight.horallegada;
    }
  };

  const getDepartureDateLocal = (flight: AdminFlight): string => {
    try {
      if (!flight.fechasalida) return "Invalid Date";
      
      // Formatear la fecha que ya está en la BD
      const date = dayjs(flight.fechasalida);
      if (!date.isValid()) return flight.fechasalida;
      
      return date.format("DD/MM/YYYY");
    } catch (error) {
      console.error("Error formateando fecha de salida:", error);
      return flight.fechasalida || "Invalid Date";
    }
  };

  const getArrivalDateLocal = (flight: AdminFlight): string => {
    try {
      if (!flight.fechallegada) return "Invalid Date";
      
      // Formatear la fecha que ya está en la BD
      const date = dayjs(flight.fechallegada);
      if (!date.isValid()) return flight.fechallegada;
      
      return date.format("DD/MM/YYYY");
    } catch (error) {
      console.error("Error formateando fecha de llegada:", error);
      return flight.fechallegada || "Invalid Date";
    }
  };

  const getTimezoneInfo = (city: string): string => {
    try {
      const tz = getTimezoneForCity(city);
      if (!tz) return "";
      
      const now = dayjs().tz(tz);
      const offset = now.format("Z");
      return `UTC${offset}`;
    } catch (error) {
      return "";
    }
  };

  const formatDuration = (durationMinutes: string | number): string => {
    const minutes = typeof durationMinutes === 'string' ? parseInt(durationMinutes) : durationMinutes;
    if (isNaN(minutes)) return durationMinutes.toString();
    
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  // Funciones para formatear fechas bonitas en el panel de detalles
  const formatDateForDetails = (dateString: string): string => {
    try {
      if (!dateString) return "Fecha no disponible";
      
      const date = dayjs(dateString);
      if (!date.isValid()) return dateString;
      
      return date.format("DD/MM/YYYY");
    } catch (error) {
      return dateString || "Fecha no disponible";
    }
  };

  const formatTimeForDetails = (timeString: string): string => {
    try {
      if (!timeString) return "Hora no disponible";
      
      // Si ya es un formato HH:mm, devolverlo
      if (timeString.includes(':')) {
        const timeParts = timeString.split(':');
        return `${timeParts[0]}:${timeParts[1]}`;
      }
      
      return timeString;
    } catch (error) {
      return timeString || "Hora no disponible";
    }
  };

  // Función para formatear precio con separadores de miles
  const formatPrice = (value: string | number) => {
    if (!value || value === 0) return '';
    
    const stringValue = value.toString();
    // Separar parte entera y decimal
    const parts = stringValue.split('.');
    
    // Formatear parte entera con puntos como separadores de miles
    const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    
    // Si hay decimales, agregarlos con coma
    if (parts.length > 1 && parts[1] !== '0' && parts[1] !== '00') {
      return integerPart + ',' + parts[1];
    }
    
    return integerPart;
  };

  // Función para limpiar el formato de precio y obtener el número
  const cleanPrice = (formattedPrice: string): number => {
    if (!formattedPrice) return 0;
    // Remover puntos y comas para obtener el valor numérico
    const cleanValue = formattedPrice.replace(/[.,]/g, '');
    return cleanValue === '' ? 0 : Number(cleanValue);
  };

  // Función para calcular el porcentaje de descuento
  const calculateDiscountPercentage = (originalPrice: number, currentPrice: number): number => {
    if (originalPrice === 0) return 0;
    const discount = ((originalPrice - currentPrice) / originalPrice) * 100;
    return Math.round(discount * 100) / 100; // Redondear a 2 decimales
  };

  // Función para formatear el porcentaje de descuento
  const formatDiscountPercentage = (originalPrice: number, currentPrice: number): string => {
    const percentage = calculateDiscountPercentage(originalPrice, currentPrice);
    if (percentage === 0) return "Sin descuento";
    if (percentage === 100) return "100% de descuento";
    if (percentage > 0) return `${percentage}% de descuento`;
    return `${Math.abs(percentage)}% de incremento`;
  };

  // Verificar acceso de admin
  useEffect(() => {
    if (authLoading) {
      return;
    }
    
    if (!user) {
      router.push("/password/login");
      return;
    }
    
    // Solo admins tienen acceso (no root)
    if (!isAdmin) {
      router.push("/");
      return;
    }
  }, [user, isAdmin, authLoading, router]);

  // Cargar vuelos al iniciar
  useEffect(() => {
    loadFlights();
  }, []);

  // Auto-hide notifications
  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => setShowSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  useEffect(() => {
    if (showError) {
      const timer = setTimeout(() => setShowError(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [showError]);

  const loadFlights = async () => {
    try {
      setLoading(true);
      
      // Intentar con getAllFlights primero
      let flightsData;
      try {
        flightsData = await apiService.getAllFlights();
      } catch (apiError) {
        // Si falla, intentar llamada directa al endpoint
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vuelos`);
        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }
        flightsData = await response.json();
      }
      
      if (!Array.isArray(flightsData)) {
        setShowError(true);
        setErrorMessage("Formato de datos incorrecto recibido del servidor");
        return;
      }
      
      if (flightsData.length === 0) {
        setFlights([]);
        return;
      }
      
      // Asumir que los datos vienen directamente con la estructura de la BD
      const mappedFlights: AdminFlight[] = flightsData.map((flight: any) => {
        // Calcular asientos por defecto basado en el tipo de vuelo
        const defaultTotalSeats = flight.tipo === 'internacional' || flight.class === 'business' ? 180 : 120;
        const totalSeats = flight.asientostotales || flight.totalSeats || flight.asientos_totales || defaultTotalSeats;
        const availableSeats = flight.asientosdisponibles || flight.availableSeats || flight.asientos_disponibles || totalSeats;
        
        return {
          id: flight.idvuelo || flight.id || '',
          codigovuelo: flight.codigovuelo || flight.flightNumber || '',
          origen: flight.origen || flight.origin || '',
          destino: flight.destino || flight.destination || '',
          fechasalida: flight.fechasalida || flight.departureDate || '',
          horasalida: flight.horasalida || flight.departureTime || '',
          fechallegada: flight.fechallegada || flight.arrivalDate || '',
          horallegada: flight.horallegada || flight.arrivalTime || '',
          duracion: flight.duracion || flight.duration || '',
          costo: flight.costo || flight.price || 0,
          precio_original: flight.precio_original || flight.original_price || flight.costo || flight.price || 0,
          tipo: flight.tipo || (flight.class === 'business' ? 'internacional' : 'nacional') || 'nacional',
          estado: flight.estado || 'disponible',
          asientostotales: totalSeats,
          asientosdisponibles: availableSeats
        };
      });
      
      setFlights(mappedFlights);
    } catch (error) {
      console.error("Error al cargar vuelos:", error);
      setShowError(true);
      setErrorMessage("Error al cargar los vuelos: " + (error instanceof Error ? error.message : 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  };

  // Filtrar vuelos por código
  const filteredFlights = flights.filter(flight =>
    flight.codigovuelo && flight.codigovuelo.toLowerCase().includes(searchCode.toLowerCase())
  );

  const handleFlightSelect = (flight: AdminFlight) => {
    setSelectedFlight(flight);
    // Usar precio_original desde la BD, o costo actual como fallback
    setOriginalPrice(flight.precio_original || flight.costo || 0);
    setNewPrice(formatPrice(flight.costo || 0));
    setEditingPrice(false);
  };

  const handleEditPrice = () => {
    setEditingPrice(true);
  };

  const handleSavePrice = async () => {
    if (!selectedFlight) return;

    try {
      setLoading(true);
      
      // Limpiar el precio formateado y convertir a número
      const cleanedPrice = cleanPrice(newPrice);
      
      if (cleanedPrice > 99999999) {
        setShowError(true);
        setErrorMessage("El precio no puede exceder $99.999.999");
        setLoading(false);
        return;
      }
      
      if (cleanedPrice < 0) {
        setShowError(true);
        setErrorMessage("El precio no puede ser negativo");
        setLoading(false);
        return;
      }
      
      console.log('Vuelo seleccionado completo:', selectedFlight);
      
      // Preparar todos los datos del vuelo para PUT, pero solo cambiar el precio
      const updateData = {
        origen: selectedFlight.origen,
        destino: selectedFlight.destino,
        fechaSalida: selectedFlight.fechasalida,
        horaSalida: selectedFlight.horasalida,
        fechaLlegada: selectedFlight.fechallegada,
        horaLlegada: selectedFlight.horallegada,
        duracion: selectedFlight.duracion,
        costo: cleanedPrice,  // Este campo cambia (precio actual)
        precio_original: selectedFlight.precio_original || originalPrice, // Mantener precio original
        tipo: selectedFlight.tipo,
        estado: selectedFlight.estado || 'disponible'
        // No incluir asientos para evitar problemas JSON
      };
      
      console.log('Datos a enviar para actualización PUT completa:', updateData);
      
      const token = localStorage.getItem('vuelavuela_token');
      
      // Usar PUT estándar
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vuelos/${selectedFlight.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Error response status:', response.status);
        console.error('Error response:', errorData);
        throw new Error(`Error al actualizar el precio (${response.status}): ${errorData}`);
      }

      // Crear el vuelo actualizado localmente con el nuevo precio
      const updatedFlight: AdminFlight = {
        ...selectedFlight,
        costo: cleanedPrice,
        precio_original: selectedFlight.precio_original || originalPrice // Mantener precio original
      };
      
      // Actualizar el vuelo en la lista
      setFlights(prev => prev.map(flight => 
        flight.id === selectedFlight.id ? updatedFlight : flight
      ));
      setSelectedFlight(updatedFlight);
      setEditingPrice(false);
      
      setShowSuccess(true);
      setErrorMessage("Precio actualizado exitosamente");
    } catch (error: any) {
      console.error("Error al actualizar precio:", error);
      setShowError(true);
      
      // Mostrar mensaje de error más específico
      if (error.message && error.message.includes('constraint')) {
        setErrorMessage("Error de base de datos: Faltan campos requeridos");
      } else if (error.message && error.message.includes('network')) {
        setErrorMessage("Error de conexión al servidor");
      } else {
        setErrorMessage(error.message || "Error al actualizar el precio");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingPrice(false);
    setNewPrice(formatPrice(selectedFlight?.costo || 0));
  };

  // Función para verificar si un vuelo tiene reservas o compras
  const checkFlightReservations = async (flightId: string): Promise<{ hasReservations: boolean, hasCompras: boolean, count: number, error?: string }> => {
    console.log('🔍 Verificando restricciones para el vuelo:', flightId);
    
    try {
      const token = localStorage.getItem('vuelavuela_token');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
      
      console.log('🌐 API URL:', apiUrl);
      console.log('🔑 Token disponible:', !!token);
      
      let hasReservations = false;
      let hasCompras = false;
      let totalCount = 0;
      let errors = [];
      
      // Intentar múltiples rutas para reservas
      const reservasUrls = [
        `${apiUrl}/reservas/vuelo/${flightId}`,
        `${apiUrl}/reservas?idvuelo=${flightId}`,
        `${apiUrl}/reserva/vuelo/${flightId}`
      ];
      
      for (const url of reservasUrls) {
        try {
          console.log('🔍 Intentando verificar reservas en:', url);
          const response = await fetch(url, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          console.log('📡 Respuesta reservas:', response.status, response.statusText);
          
          if (response.ok) {
            const data = await response.json();
            console.log('📊 Datos de reservas recibidos:', data);
            
            if (Array.isArray(data) && data.length > 0) {
              hasReservations = true;
              totalCount += data.length;
              console.log('✅ Encontradas', data.length, 'reservas');
              break;
            } else if (data && typeof data === 'object' && (data.reservas || data.data)) {
              const reservasList = data.reservas || data.data;
              if (Array.isArray(reservasList) && reservasList.length > 0) {
                hasReservations = true;
                totalCount += reservasList.length;
                console.log('✅ Encontradas', reservasList.length, 'reservas en objeto anidado');
                break;
              }
            }
          } else if (response.status === 404) {
            console.log('📭 No se encontraron reservas (404) - esto es normal');
            // 404 es normal, significa que no hay reservas
            continue;
          } else {
            console.warn('⚠️ Error en verificación de reservas:', response.status, await response.text());
            errors.push(`Reservas: ${response.status}`);
          }
        } catch (error) {
          console.warn('⚠️ Error en URL de reservas:', url, error);
          errors.push(`Reservas URL error: ${error}`);
        }
      }
      
      // Intentar múltiples rutas para compras
      const comprasUrls = [
        `${apiUrl}/compras/vuelo/${flightId}`,
        `${apiUrl}/compras?idvuelo=${flightId}`,
        `${apiUrl}/compra/vuelo/${flightId}`
      ];
      
      for (const url of comprasUrls) {
        try {
          console.log('🔍 Intentando verificar compras en:', url);
          const response = await fetch(url, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          console.log('📡 Respuesta compras:', response.status, response.statusText);
          
          if (response.ok) {
            const data = await response.json();
            console.log('📊 Datos de compras recibidos:', data);
            
            if (Array.isArray(data) && data.length > 0) {
              hasCompras = true;
              totalCount += data.length;
              console.log('✅ Encontradas', data.length, 'compras');
              break;
            } else if (data && typeof data === 'object' && (data.compras || data.data)) {
              const comprasList = data.compras || data.data;
              if (Array.isArray(comprasList) && comprasList.length > 0) {
                hasCompras = true;
                totalCount += comprasList.length;
                console.log('✅ Encontradas', comprasList.length, 'compras en objeto anidado');
                break;
              }
            }
          } else if (response.status === 404) {
            console.log('📭 No se encontraron compras (404) - esto es normal');
            // 404 es normal, significa que no hay compras
            continue;
          } else {
            console.warn('⚠️ Error en verificación de compras:', response.status, await response.text());
            errors.push(`Compras: ${response.status}`);
          }
        } catch (error) {
          console.warn('⚠️ Error en URL de compras:', url, error);
          errors.push(`Compras URL error: ${error}`);
        }
      }
      
      const result = { hasReservations, hasCompras, count: totalCount };
      console.log('📋 Resultado final de verificación:', result);
      
      return result;
      
    } catch (error) {
      console.error('❌ Error general verificando reservas/compras del vuelo:', error);
      
      // Si hay errores de red o API, mostrar una advertencia pero permitir continuar
      // solo si el usuario confirma explícitamente
      return { 
        hasReservations: false, 
        hasCompras: false, 
        count: 0, 
        error: `Error de verificación: ${error instanceof Error ? error.message : 'Error desconocido'}. No se pudo verificar si existen reservas o compras asociadas.`
      };
    }
  };

  const handleDeleteFlight = async () => {
    if (!selectedFlight) return;

    try {
      setLoading(true);
      console.log('🗑️ Iniciando proceso de eliminación para vuelo:', selectedFlight.codigovuelo);
      
      // Verificar si el vuelo tiene reservas o compras
      const reservationCheck = await checkFlightReservations(selectedFlight.id);
      
      // Si hubo error en la verificación, mostrar advertencia
      if (reservationCheck.error) {
        setLoading(false);
        setDeleteDialogOpen(false);
        setShowError(true);
        setErrorMessage(`⚠️ ${reservationCheck.error} Se recomienda verificar manualmente en la base de datos antes de eliminar el vuelo.`);
        return;
      }
      
      // Si tiene reservas o compras, bloquear eliminación
      if (reservationCheck.hasReservations || reservationCheck.hasCompras) {
        setLoading(false);
        setDeleteDialogOpen(false);
        setShowError(true);
        
        let errorMsg = `🚫 No se puede eliminar el vuelo ${selectedFlight.codigovuelo} porque tiene `;
        const details = [];
        
        if (reservationCheck.hasReservations) details.push('reservas');
        if (reservationCheck.hasCompras) details.push('compras');
        
        errorMsg += details.join(' y ') + ' asociadas';
        
        if (reservationCheck.count > 0) {
          errorMsg += ` (${reservationCheck.count} registro${reservationCheck.count > 1 ? 's' : ''})`;
        }
        
        errorMsg += '. Cancele primero todas las reservas y compras antes de eliminar el vuelo.';
        
        setErrorMessage(errorMsg);
        return;
      }
      
      console.log('✅ Verificación completada - no hay restricciones, procediendo con eliminación');
      
      // Si no hay reservas ni compras, proceder con la eliminación
      const token = localStorage.getItem('vuelavuela_token');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
      
      console.log('🔗 Enviando solicitud DELETE a:', `${apiUrl}/vuelos/${selectedFlight.id}`);
      
      const response = await fetch(`${apiUrl}/vuelos/${selectedFlight.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('📡 Respuesta DELETE:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en eliminación:', response.status, errorText);
        throw new Error(`Error al eliminar el vuelo (${response.status}): ${errorText}`);
      }
      
      console.log('✅ Vuelo eliminado exitosamente del servidor');
      
      // Remover el vuelo de la lista
      setFlights(prev => prev.filter(flight => flight.id !== selectedFlight.id));
      setSelectedFlight(null);
      setDeleteDialogOpen(false);
      
      setShowSuccess(true);
      setErrorMessage("✅ Vuelo eliminado exitosamente");
    } catch (error: any) {
      console.error("❌ Error al eliminar vuelo:", error);
      setDeleteDialogOpen(false);
      setShowError(true);
      
      // Mensaje de error más específico
      let errorMsg = "❌ Error al eliminar el vuelo";
      if (error instanceof Error) {
        if (error.message.includes('NetworkError') || error.message.includes('fetch')) {
          errorMsg += ": Error de conexión con el servidor";
        } else if (error.message.includes('401') || error.message.includes('403')) {
          errorMsg += ": Sin permisos para eliminar el vuelo";
        } else if (error.message.includes('404')) {
          errorMsg += ": El vuelo no existe o ya fue eliminado";
        } else {
          errorMsg += `: ${error.message}`;
        }
      }
      
      setErrorMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/panel-admin");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "disponible":
        return "bg-green-100 text-green-800 border-green-300";
      case "cancelado":
        return "bg-red-100 text-red-800 border-red-300";
      case "realizado":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "completado":
        return "bg-gray-100 text-gray-800 border-gray-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "disponible":
        return "Disponible";
      case "cancelado":
        return "Cancelado";
      case "realizado":
        return "Realizado";
      case "completado":
        return "Completado";
      default:
        return status;
    }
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

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div 
      className={cn("mobile-scroll-container")}
      style={{
        background: "linear-gradient(135deg, #a7f3d0 0%, #6ee7b7 25%, #34d399 50%, #10b981 75%, #059669 100%)",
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
                className="p-2 hover:bg-green-100 rounded-full transition-colors duration-200"
              >
                <Icon name="ArrowBack" sx={{ color: "#059669" }} />
              </button>
              <div className="flex-1">
                <h1 className={cn(TailwindStyles.mainTitle, "text-2xl md:text-4xl")}>
                  Administrar Vuelos 
                </h1>
                <p className={cn(TailwindStyles.subtitle, "text-sm md:text-base")}>
                  Gestión completa de vuelos con horarios locales - Panel administrativo
                </p>
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Panel de Búsqueda y Lista */}
              <div className={TailwindStyles.formSection}>
                <h3 className="text-xl font-bold text-green-600 mb-4">
                  <Icon name="Search" sx={{ mr: 1, verticalAlign: "middle", color: "#059669" }} />
                  Buscar Vuelos
                </h3>

                {/* Barra de Búsqueda */}
                <TextField
                  fullWidth
                  label="Buscar por código de vuelo"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  placeholder="Ej: VV1234"
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      '& fieldset': {
                        borderRadius: '12px',
                      },
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Search" sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                  }}
                />

                {/* Lista de Vuelos */}
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                  {loading ? (
                    <div className="text-center py-8">
                      <div className={cn(TailwindStyles.loadingSpinner, "h-8 w-8 mx-auto")}></div>
                      <p className="mt-2 text-gray-600">Cargando vuelos...</p>
                    </div>
                  ) : filteredFlights.length === 0 ? (
                    <div className="text-center py-8">
                      <Icon name="FlightTakeoff" sx={{ fontSize: 48, color: "#cbd5e1", mb: 2 }} />
                      <p className="text-gray-500">No se encontraron vuelos</p>
                      {flights.length > 0 && <p className="text-gray-400 text-sm mt-2">Total de vuelos: {flights.length}, pero ninguno coincide con la búsqueda</p>}
                    </div>
                  ) : (
                    filteredFlights.map((flight) => (
                      <div
                        key={flight.id}
                        onClick={() => handleFlightSelect(flight)}
                        className={cn(
                          "p-4 rounded-xl border-2 cursor-pointer transition-all duration-200",
                          selectedFlight?.id === flight.id
                            ? "border-green-500 bg-green-50 shadow-md"
                            : "border-gray-200 bg-white hover:border-green-300 hover:shadow-sm"
                        )}
                      >
                        {/* Header del vuelo */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-bold text-green-700 text-base sm:text-lg">
                            {flight.codigovuelo}
                          </span>
                          <span className={cn("px-2 py-1 text-xs rounded-full border", getStatusColor(flight.estado || ""))}>
                            {getStatusText(flight.estado || "")}
                          </span>
                        </div>

                        {/* Información de la ruta */}
                        <div className="space-y-2">
                          <div className="flex items-center gap-1 mb-2">
                            <Icon name="FlightTakeoff" sx={{ fontSize: 16, color: "#10b981" }} />
                            <span className="font-medium">{flight.origen}</span>
                            <Icon name="ArrowRight" sx={{ fontSize: 14, color: "#cbd5e1", mx: 1 }} />
                            <Icon name="FlightLand" sx={{ fontSize: 16, color: "#f59e0b" }} />
                            <span className="font-medium">{flight.destino}</span>
                          </div>

                          {/* Fechas compactas */}
                          <div className="bg-gray-50 p-2 rounded-lg">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              <div className="flex items-center gap-1">
                                <Icon name="CalendarToday" sx={{ fontSize: 12, color: "#10b981" }} />
                                <span className="text-gray-600">Salida:</span>
                                <span className="font-semibold">{getDepartureDateLocal(flight)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Icon name="CalendarToday" sx={{ fontSize: 12, color: "#f59e0b" }} />
                                <span className="text-gray-600">Llegada:</span>
                                <span className="font-semibold">{getArrivalDateLocal(flight)}</span>
                              </div>
                            </div>
                          </div>

                          {/* Precio */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              <Icon name="AttachMoney" sx={{ fontSize: 16, color: "#059669" }} />
                              <span className="font-bold text-green-700">${formatPrice(flight.costo || 0)}</span>
                            </div>
                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                              {formatDuration(flight.duracion)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Panel de Detalles */}
              <div className={TailwindStyles.formSection}>
                <h3 className="text-xl font-bold text-green-600 mb-4">
                  <Icon name="Info" sx={{ mr: 1, verticalAlign: "middle", color: "#059669" }} />
                  Detalles del Vuelo
                </h3>

                {selectedFlight ? (
                  <div className="space-y-4">
                    {/* Información Principal */}
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
                      <h4 className="text-2xl font-bold text-green-700 mb-2">
                        {selectedFlight.codigovuelo}
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Icon name="Flight" sx={{ fontSize: 18, color: "#059669" }} />
                          <span className="font-semibold">Tipo:</span>
                          <Chip 
                            label={selectedFlight.tipo === "nacional" ? "Nacional" : "Internacional"}
                            size="small"
                            sx={{ 
                              backgroundColor: selectedFlight.tipo === "nacional" ? "#d1fae5" : "#dbeafe",
                              color: selectedFlight.tipo === "nacional" ? "#065f46" : "#1e40af"
                            }}
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Icon name="LocationOn" sx={{ fontSize: 18, color: "#059669" }} />
                          <span className="font-semibold">Estado:</span>
                          <Chip 
                            label={getStatusText(selectedFlight.estado || "")}
                            size="small"
                            sx={{ 
                              backgroundColor: selectedFlight.estado === "disponible" ? "#10b981" : 
                                             selectedFlight.estado === "cancelado" ? "#ef4444" :
                                             selectedFlight.estado === "realizado" ? "#3b82f6" : "#6b7280",
                              color: "#fff"
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Ruta */}
                    <div className="bg-white p-4 rounded-xl border border-gray-200">
                      <h5 className="font-semibold text-gray-700 mb-3">Ruta</h5>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Icon name="FlightTakeoff" sx={{ fontSize: 18, color: "#10b981" }} />
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">Origen</p>
                            <p className="font-semibold">{selectedFlight.origen}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Icon name="FlightLand" sx={{ fontSize: 18, color: "#10b981" }} />
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">Destino</p>
                            <p className="font-semibold">{selectedFlight.destino}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Horarios */}
                    <div className="bg-white p-4 rounded-xl border border-gray-200">
                      <h5 className="font-semibold text-gray-700 mb-3">Horarios</h5>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Salida</p>
                          <div className="flex items-center gap-1">
                            <Icon name="CalendarToday" sx={{ fontSize: 14, color: "#64748b" }} />
                            <span className="text-sm font-semibold">{formatDateForDetails(selectedFlight.fechasalida)}</span>
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            <Icon name="Clock" sx={{ fontSize: 14, color: "#64748b" }} />
                              <span className="text-sm">{formatTimeForDetails(selectedFlight.horasalida)}</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Llegada</p>
                          <div className="flex items-center gap-1">
                            <Icon name="CalendarToday" sx={{ fontSize: 14, color: "#64748b" }} />
                            <span className="text-sm font-semibold">{formatDateForDetails(selectedFlight.fechallegada)}</span>
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            <Icon name="Clock" sx={{ fontSize: 14, color: "#64748b" }} />
                              <span className="text-sm">{formatTimeForDetails(selectedFlight.horallegada)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                          <Icon name="Clock" sx={{ fontSize: 16, color: "#64748b" }} />
                          <span className="text-sm text-gray-600">Duración:</span>
                          <span className="font-semibold">{formatDuration(selectedFlight.duracion)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Precio */}
                    <div className="bg-white p-4 rounded-xl border border-gray-200">
                      <h5 className="font-semibold text-gray-700 mb-3">Precio</h5>
                      
                      {editingPrice ? (
                        <div className="space-y-4">
                          {/* Información del precio original */}
                          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-blue-700 font-medium">Precio original:</span>
                              <span className="font-bold text-blue-800">${formatPrice(selectedFlight.precio_original || 0)}</span>
                            </div>
                          </div>

                          <TextField
                            fullWidth
                            label="Nuevo Precio (COP)"
                            type="text"
                            value={newPrice}
                            onChange={(e) => {
                              const value = e.target.value;
                              
                              // Solo permitir números, no otros caracteres
                              if (!/^\d*$/.test(value.replace(/[.,]/g, ''))) {
                                return; // No actualizar si contiene caracteres no numéricos
                              }
                              
                              // Remover puntos y comas para obtener el valor numérico
                              const cleanValue = value.replace(/[.,]/g, '');
                              const numValue = cleanValue === '' ? 0 : Number(cleanValue);
                              
                              if (numValue > 99999999) {
                                setShowError(true);
                                setErrorMessage("El precio no puede exceder $99.999.999");
                                return;
                              }
                              
                              // Formatear y actualizar el valor (permitir 0)
                              const formattedValue = numValue === 0 ? '0' : formatPrice(numValue.toString());
                              setNewPrice(formattedValue);
                            }}
                            onKeyPress={(event) => {
                              // Solo permitir números
                              if (!/[0-9]/.test(event.key)) {
                                event.preventDefault();
                              }
                            }}
                            placeholder="0"
                            helperText={`Máximo: $99.999.999 - Ingrese 0 para descuento total`}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: '12px',
                                '& fieldset': {
                                  borderRadius: '12px',
                                },
                              },
                            }}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <span style={{ color: "#64748b", fontWeight: "bold" }}>$</span>
                                </InputAdornment>
                              ),
                            }}
                          />

                          {/* Mostrar porcentaje de descuento en tiempo real */}
                          {(selectedFlight.precio_original || 0) > 0 && (
                            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-3 rounded-lg border border-green-200">
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-green-700 font-medium">Descuento aplicado:</span>
                                <span className={cn(
                                  "font-bold px-2 py-1 rounded-full text-xs",
                                  calculateDiscountPercentage(selectedFlight.precio_original || 0, cleanPrice(newPrice)) === 100 
                                    ? "bg-red-100 text-red-800" 
                                    : calculateDiscountPercentage(selectedFlight.precio_original || 0, cleanPrice(newPrice)) > 0
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-800"
                                )}>
                                  {formatDiscountPercentage(selectedFlight.precio_original || 0, cleanPrice(newPrice))}
                                </span>
                              </div>
                              {calculateDiscountPercentage(selectedFlight.precio_original || 0, cleanPrice(newPrice)) === 100 && (
                                <div className="mt-1 text-xs text-red-600 font-medium">
                                  ⚠️ Vuelo gratuito (100% descuento)
                                </div>
                              )}
                            </div>
                          )}
                          <div className="flex gap-2">
                            <button
                              onClick={handleSavePrice}
                              disabled={loading}
                              className={cn(
                                "flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl",
                                "font-medium transition-all duration-200 shadow-md hover:shadow-lg",
                                "disabled:opacity-50 disabled:cursor-not-allowed"
                              )}
                            >
                              <Icon name="CheckCircle" sx={{ fontSize: 18, mr: 0.5 }} />
                              Guardar
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-medium transition-all duration-200"
                            >
                              <Icon name="X" sx={{ fontSize: 18, mr: 0.5 }} />
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Icon name="AttachMoney" sx={{ fontSize: 20, color: "#059669" }} />
                              <span className="text-sm text-gray-600">Precio:</span>
                            </div>
                            <div className="text-right">
                              <span className={cn(
                                "text-2xl font-bold",
                                selectedFlight.costo === 0 ? "text-red-600" : "text-green-700"
                              )}>
                                {selectedFlight.costo === 0 ? "GRATUITO" : `$${formatPrice(selectedFlight.costo || 0)}`}
                              </span>
                              {selectedFlight.costo === 0 && (
                                <div className="text-xs text-red-500 font-medium mt-1">
                                  100% de descuento
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Información adicional del precio */}
                          {(selectedFlight.precio_original || 0) !== (selectedFlight.costo || 0) && (selectedFlight.precio_original || 0) > 0 && (
                            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-blue-700">Precio original:</span>
                                <span className="font-medium text-blue-800">${formatPrice(selectedFlight.precio_original || 0)}</span>
                              </div>
                              <div className="flex items-center justify-between text-xs mt-1">
                                <span className="text-blue-700">Descuento aplicado:</span>
                                <span className={cn(
                                  "font-bold px-2 py-0.5 rounded-full",
                                  calculateDiscountPercentage(selectedFlight.precio_original || 0, selectedFlight.costo || 0) === 100 
                                    ? "bg-red-100 text-red-800" 
                                    : "bg-green-100 text-green-800"
                                )}>
                                  {formatDiscountPercentage(selectedFlight.precio_original || 0, selectedFlight.costo || 0)}
                                </span>
                              </div>
                            </div>
                          )}

                          <button
                            onClick={handleEditPrice}
                            className={cn(
                              TailwindStyles.primaryButton,
                              "w-full bg-blue-600 hover:bg-blue-700 text-white",
                              "border-blue-600 hover:border-blue-700"
                            )}
                          >
                            <Icon name="Edit" sx={{ fontSize: 18, mr: 0.5 }} />
                            Editar Precio
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Botón Eliminar */}
                    <button
                      onClick={() => setDeleteDialogOpen(true)}
                      className={cn(
                        "px-8 py-3 bg-gradient-to-r from-red-600 to-red-700",
                        "hover:from-red-700 hover:to-red-800",
                        "text-white font-semibold text-lg rounded-xl",
                        "shadow-lg hover:shadow-xl",
                        "transform hover:-translate-y-1 transition-all duration-200",
                        "focus:outline-none focus:ring-4 focus:ring-red-300",
                        "w-full flex items-center justify-center gap-2"
                      )}
                    >
                      <Icon name="Delete" sx={{ fontSize: 20 }} />
                      Eliminar Vuelo
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Icon name="Flight" sx={{ fontSize: 64, color: "#cbd5e1", mb: 2 }} />
                    <p className="text-gray-500">Selecciona un vuelo para ver los detalles</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        {deleteDialogOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-in">
              <div className="text-center mb-6">
                <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <Icon name="Alert" sx={{ fontSize: 32, color: "#dc2626" }} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">¿Eliminar Vuelo?</h3>
                <p className="text-gray-600">
                  ¿Estás seguro de que deseas eliminar el vuelo <span className="font-bold text-gray-900">{selectedFlight?.codigovuelo}</span>?
                </p>
                <p className="text-sm text-red-600 mt-2">Esta acción no se puede deshacer.</p>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteDialogOpen(false)}
                  className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-semibold transition-all duration-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDeleteFlight}
                  disabled={loading}
                  className={cn(
                    "flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl",
                    "font-semibold transition-all duration-200 shadow-lg hover:shadow-xl",
                    "disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  )}
                >
                  {loading ? (
                    <>
                      <div className={cn(TailwindStyles.loadingSpinner, "h-5 w-5")}></div>
                      Eliminando...
                    </>
                  ) : (
                    <>
                      <Icon name="Delete" sx={{ fontSize: 20 }} />
                      Eliminar
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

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

        {/* Error Notification */}
        {showError && (
          <div className={TailwindStyles.errorNotification}>
            <Icon name="Alert" sx={{ mr: 1 }} />
            <span>{errorMessage}</span>
            <button 
              onClick={() => setShowError(false)}
              className={TailwindStyles.notificationCloseButton}
            >
              ✕
            </button>
          </div>
        )}
      </div>
  );
}
