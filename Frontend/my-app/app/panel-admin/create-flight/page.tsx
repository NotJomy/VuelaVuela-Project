"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../src/contexts/AuthContext";
import { flightService, Flight } from "../../../src/services/flightService";
import {
  TextField,
  MenuItem,
  InputAdornment,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import advancedFormat from "dayjs/plugin/advancedFormat";
import { Icon } from "../../../src/components";
import { TailwindStyles, cn } from "../../../src/styles/tailwind-components";

// Extensiones de Day.js para manejo de zonas horarias
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(advancedFormat);

interface FlightForm {
  tipo: "nacional" | "internacional";
  codigoVuelo: string;
  origen: string;
  destino: string;
  fechaSalida: string;
  horaSalida: string;
  // Campos removidos: fechaLlegada, horaLlegada
  duracionHoras: number;  // Nuevo: horas de duración
  duracionMinutos: number; // Nuevo: minutos de duración
  costo: number;
  estado: "disponible" | "cancelado" | "realizado" | "completado";
  asientosTotales: number;
  asientosDisponibles: number;
}

// Componente personalizado para DatePicker que filtra props problemáticas
const DatePickerTextField = React.forwardRef<HTMLDivElement, any>((props, ref) => {
  const { 
    sectionListRef, 
    areAllSectionsEmpty,
    enableAccessibleFieldDOMStructure,
    timezoneToRender,
    ...filteredProps 
  } = props;
  return <TextField {...filteredProps} ref={ref} />;
});

DatePickerTextField.displayName = 'DatePickerTextField';

// Ciudades disponibles para vuelos nacionales e internacionales
const CIUDADES_NACIONALES = ["Pereira", "Bogotá", "Medellín", "Cali", "Cartagena"];
const CIUDADES_COLOMBIANAS = ["Pereira", "Bogotá", "Medellín", "Cali", "Cartagena"];
const CIUDADES_EXTRANJERAS = ["Madrid", "Londres", "New York", "Buenos Aires", "Miami"];
const CIUDADES_INTERNACIONALES_TODAS = [...CIUDADES_COLOMBIANAS, ...CIUDADES_EXTRANJERAS];

// Mapeo de ciudades a zonas horarias IANA
const CITY_TIMEZONES: Record<string, string> = {
  // Colombia (todas comparten la misma zona horaria)
  Pereira: "America/Bogota",
  "Bogotá": "America/Bogota",
  "Medellín": "America/Bogota",
  Cali: "America/Bogota",
  Cartagena: "America/Bogota",
  // Extranjeras
  Madrid: "Europe/Madrid",
  Londres: "Europe/London",
  "New York": "America/New_York",
  Miami: "America/New_York",
  "Buenos Aires": "America/Argentina/Buenos_Aires",
};

const getTimezoneForCity = (city: string | undefined): string | null => {
  if (!city) return null;
  return CITY_TIMEZONES[city] ?? null;
};

// Calcula la hora local de llegada en la zona horaria del destino
const getLocalArrivalString = (
  origen: string,
  destino: string,
  fechaSalida: string,
  horaSalida: string,
  duracionMin: number
): string => {
  const originTz = getTimezoneForCity(origen);
  const destTz = getTimezoneForCity(destino);
  if (!originTz || !destTz) return "";
  if (!fechaSalida || !horaSalida || !duracionMin || duracionMin <= 0) return "";

  // Fecha y hora de salida interpretadas en la zona horaria del origen
  const salidaOrigin = dayjs.tz(`${fechaSalida} ${horaSalida}`, "YYYY-MM-DD HH:mm", originTz);
  if (!salidaOrigin.isValid()) return "";

  // Sumar duración y convertir a la zona del destino
  const llegadaOrigin = salidaOrigin.add(duracionMin, "minute");
  const llegadaDestino = llegadaOrigin.tz(destTz);

  const fecha = llegadaDestino.format("YYYY-MM-DD");
  const hora = llegadaDestino.format("HH:mm");
  const offset = llegadaDestino.format("Z"); // p.ej. +01:00

  return `${fecha} ${hora} (${destino} UTC${offset})`;
};

export default function CreateFlightPage() {
  const router = useRouter();
  const { user, isAdmin, isRoot, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState<FlightForm>({
    tipo: "nacional",
    codigoVuelo: "",
    origen: "",
    destino: "",
    fechaSalida: "",
    horaSalida: "",
    duracionHoras: 0,
    duracionMinutos: 0,
    costo: 0,  
    estado: "disponible",
    asientosTotales: 150,
    asientosDisponibles: 150,
  });

  // Generar código de vuelo único verificando la base de datos
  const generateUniqueFlightCode = async () => {
    const prefix = formData.tipo === "nacional" ? "VV" : "VVI";
    let attempts = 0;
    const maxAttempts = 100;
    
    while (attempts < maxAttempts) {
      const random = Math.floor(Math.random() * 9000) + 1000;
      const code = `${prefix}${random}`;
      
      try {
        const flights = await flightService.getAllFlights();
        const codeExists = flights.some(flight => flight.codigoVuelo === code);
        
        if (!codeExists) {
          return code;
        }
      } catch (error) {
        console.error('Error verificando códigos existentes:', error);
        return code;
      }
      
      attempts++;
    }
    
    const timestamp = Date.now().toString().slice(-4);
    return `${prefix}${timestamp}`;
  };

  const handleGenerateCode = async (showNotification: boolean = true) => {
    try {
      const uniqueCode = await generateUniqueFlightCode();
      setFormData(prev => ({
        ...prev,
        codigoVuelo: uniqueCode
      }));
      
      if (showNotification) {
        setShowSuccess(true);
        setErrorMessage(`Código generado: ${uniqueCode}`);
      }
    } catch (error) {
      console.error('Error generando código único:', error);
      if (showNotification) {
        setShowError(true);
        setErrorMessage("Error generando código único");
      }
    }
  };

  // Verificar acceso de admin y generar código inicial
  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push("/password/login");
      return;
    }
    
    // Solo admins tienen acceso (no root)
    if (!isAdmin) {
      router.push("/");
      return;
    }

    // Generar código inicial al cargar la página
    if (!formData.codigoVuelo && formData.tipo) {
      handleGenerateCode(false);
    }
  }, [user, isAdmin, authLoading, router, formData.codigoVuelo, formData.tipo]);

  // Actualizar capacidad automáticamente cuando cambia el tipo de vuelo
  useEffect(() => {
    const capacity = formData.tipo === "nacional" ? 150 : 250;
    setFormData(prev => ({
      ...prev,
      asientosTotales: capacity,
      asientosDisponibles: capacity
    }));
  }, [formData.tipo]);

  // Generar código automáticamente al cambiar el tipo de vuelo
  useEffect(() => {
    if (formData.tipo) {
      handleGenerateCode(false); // false = no mostrar notificación
    }
  }, [formData.tipo]);

  // Nueva función para calcular duración total en minutos
  const getDuracionTotalMinutos = () => {
    return (formData.duracionHoras * 60) + formData.duracionMinutos;
  };

  // Nueva función para calcular fecha y hora de llegada usando UTC
  const calcularLlegadaUTC = () => {
    if (!formData.fechaSalida || !formData.horaSalida || getDuracionTotalMinutos() <= 0) {
      return null;
    }

    try {
      const originTz = getTimezoneForCity(formData.origen);
      if (!originTz) return null;

      // Crear fecha/hora de salida en zona local del origen
      const salidaLocal = dayjs.tz(
        `${formData.fechaSalida} ${formData.horaSalida}`, 
        "YYYY-MM-DD HH:mm", 
        originTz
      );

      if (!salidaLocal.isValid()) return null;

      // Agregar duración para obtener llegada
      const llegadaLocal = salidaLocal.add(getDuracionTotalMinutos(), 'minute');

      return {
        fechaSalidaUTC: salidaLocal.utc().format('YYYY-MM-DD'),
        horaSalidaUTC: salidaLocal.utc().format('HH:mm:ss'),
        fechaLlegadaUTC: llegadaLocal.utc().format('YYYY-MM-DD'), 
        horaLlegadaUTC: llegadaLocal.utc().format('HH:mm:ss'),
        duracionMinutos: getDuracionTotalMinutos()
      };
    } catch (error) {
      console.error('Error calculando llegada UTC:', error);
      return null;
    }
  };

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

  // Función para formatear duración de minutos a formato legible
  const formatDuration = (minutes: number) => {
    if (minutes === 0) return 'No calculada';
    
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (hours === 0) {
      return `${remainingMinutes}min`;
    } else if (remainingMinutes === 0) {
      return `${hours}h`;
    } else {
      return `${hours}h ${remainingMinutes}min`;
    }
  };

  // Función para obtener ciudades disponibles según el tipo de vuelo
  const getCiudadesDisponibles = (field: 'origen' | 'destino', tipoVuelo: string): string[] => {
    if (tipoVuelo === 'nacional') {
      return CIUDADES_NACIONALES;
    } else {
      // Para vuelos internacionales, todas las ciudades están disponibles como origen
      if (field === 'origen') {
        return CIUDADES_INTERNACIONALES_TODAS;
      } else {
        // Para destino, depende del origen seleccionado
        return getCiudadesDestinoInternacionales();
      }
    }
  };

  // Función para obtener ciudades de destino internacionales válidas según el origen
  const getCiudadesDestinoInternacionales = (): string[] => {
    if (!formData.origen) return [];
    
    const esOrigenColombiano = CIUDADES_COLOMBIANAS.includes(formData.origen);
    
    if (esOrigenColombiano) {
      // Si el origen es colombiano, solo se puede ir a ciudades extranjeras
      return CIUDADES_EXTRANJERAS;
    } else {
      // Si el origen es extranjero, solo se puede ir a ciudades colombianas
      return CIUDADES_COLOMBIANAS;
    }
  };

  // Función para obtener ciudades de destino filtradas (excluyendo el origen)
  const getCiudadesDestinoFiltradas = (): string[] => {
    const ciudadesDisponibles = getCiudadesDisponibles('destino', formData.tipo);
    return ciudadesDisponibles.filter((ciudad: string) => ciudad !== formData.origen);
  };

  const handleInputChange = (field: keyof FlightForm) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any
  ) => {
    const value = event.target.value;
    
    // Bloquear edición manual del código de vuelo
    if (field === 'codigoVuelo') {
      console.log('⚠️ El código de vuelo se genera automáticamente y no puede editarse manualmente');
      return;
    }
    
    if (field === 'tipo') {
      const capacity = value === "nacional" ? 150 : 250;
      setFormData(prev => ({
        ...prev,
        [field]: value,
        asientosTotales: capacity,
        asientosDisponibles: capacity,
        // Limpiar origen y destino al cambiar tipo
        origen: "",
        destino: ""
      }));
      return;
    }
    
    if (field === 'origen') {
      setFormData(prev => ({
        ...prev,
        [field]: value,
        // Limpiar destino si es igual al nuevo origen
        destino: prev.destino === value ? "" : prev.destino
      }));
      return;
    }
    
    if (field === 'costo') {
      // Remover puntos y comas para obtener el valor numérico
      const cleanValue = value.replace(/[.,]/g, '');
      const numValue = cleanValue === '' ? 0 : Number(cleanValue);
      
      if (numValue > 99999999.99) {
        setShowError(true);
        setErrorMessage("El precio no puede exceder $99.999.999,99");
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        [field]: numValue
      }));
      return;
    }
    
    if (field === 'duracionHoras' || field === 'duracionMinutos') {
      const numValue = Math.max(0, Number(value));
      
      // Validar rangos apropiados
      if (field === 'duracionHoras' && numValue > 24) {
        setShowError(true);
        setErrorMessage("Las horas de duración no pueden exceder 24");
        return;
      }
      
      if (field === 'duracionMinutos' && numValue > 59) {
        setShowError(true);
        setErrorMessage("Los minutos de duración no pueden exceder 59");
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        [field]: numValue
      }));
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: field === 'asientosTotales' || field === 'asientosDisponibles' 
        ? Number(value) 
        : value
    }));

    if (field === 'asientosTotales') {
      setFormData(prev => ({
        ...prev,
        asientosTotales: Number(value),
        asientosDisponibles: Number(value)
      }));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    try {
      // Validar duración mínima - debe tener al menos 1 minuto total
      const duracionTotal = getDuracionTotalMinutos();
      if (duracionTotal <= 0) {
        throw new Error('La duración del vuelo debe ser mayor a 0 minutos. Puede usar 0h 30m, por ejemplo.');
      }

      // Calcular fechas y horas UTC
      const llegadaData = calcularLlegadaUTC();
      if (!llegadaData) {
        throw new Error('Error calculando la hora de llegada. Verifique que todos los campos estén correctamente llenados.');
      }

      // Crear objeto de vuelo con datos en UTC
      const flightData = {
        tipo: formData.tipo,
        codigoVuelo: formData.codigoVuelo,
        origen: formData.origen,
        destino: formData.destino,
        fechaSalida: llegadaData.fechaSalidaUTC,
        horaSalida: llegadaData.horaSalidaUTC,
        fechaLlegada: llegadaData.fechaLlegadaUTC,
        horaLlegada: llegadaData.horaLlegadaUTC,
        duracion: llegadaData.duracionMinutos,
        costo: formData.costo,
        estado: formData.estado,
        asientosTotales: formData.asientosTotales,
        asientosDisponibles: formData.asientosDisponibles,
      };

      console.log('🛫 Datos del vuelo a enviar (UTC):', flightData);

      const validationErrors = flightService.validateFlightData(flightData);
      if (validationErrors.length > 0) {
        throw new Error(validationErrors.join(', '));
      }

      await flightService.createFlight(flightData);
      
      setShowSuccess(true);
      setErrorMessage("Vuelo creado exitosamente con horarios en UTC");
      
      // Limpiar formulario
      setFormData({
        tipo: "nacional",
        codigoVuelo: "",
        origen: "",
        destino: "",
        fechaSalida: "",
        horaSalida: "",
        duracionHoras: 0,
        duracionMinutos: 0,
        costo: 0,
        estado: "disponible",
        asientosTotales: 150,
        asientosDisponibles: 150,
      });
    } catch (error) {
      console.error("Error:", error);
      setShowError(true);
      setErrorMessage(error instanceof Error ? error.message : "Error al crear el vuelo");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/panel-admin");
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
                <h1 className={TailwindStyles.mainTitle}>
                  Crear Nuevo Vuelo
                </h1>
                <p className={TailwindStyles.subtitle}>
                  Sistema de gestión de vuelos - Panel administrativo
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Sección: Información del Vuelo */}
              <div className={TailwindStyles.formSection}>
                <h3 className="text-xl font-bold text-green-600 text-center mb-4">
                  <Icon name="FlightTakeoff" sx={{ mr: 1, verticalAlign: "middle", color: "#059669" }} />
                  Información del Vuelo
                </h3>
                
                <div className={TailwindStyles.formGrid}>
                  {/* Tipo de Vuelo */}
                  <TextField
                    select
                    fullWidth
                    label="Tipo de Vuelo"
                    value={formData.tipo}
                    onChange={handleInputChange('tipo')}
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
                          <Icon name="Flight" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  >
                    <MenuItem value="nacional">Nacional</MenuItem>
                    <MenuItem value="internacional">Internacional</MenuItem>
                  </TextField>

                  {/* Código de Vuelo - Solo Lectura */}
                  <div className="flex gap-2">
                    <TextField
                      fullWidth
                      label="Código de Vuelo"
                      value={formData.codigoVuelo || 'Generando...'}
                      InputProps={{
                        readOnly: true,
                        startAdornment: (
                          <InputAdornment position="start">
                            <Icon name="Badge" sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '12px',
                          '& fieldset': {
                            borderRadius: '12px',
                          },
                          backgroundColor: '#f8f9fa',
                        },
                      }}
                      helperText="Código generado automáticamente según el tipo de vuelo"
                    />
                    <button
                      type="button"
                      onClick={() => handleGenerateCode(true)} // true = mostrar notificación
                      className={cn(
                        "px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl",
                        "font-medium transition-all duration-200 whitespace-nowrap shadow-lg hover:shadow-xl",
                        "flex items-center gap-2"
                      )}
                      title="Generar nuevo código único"
                    >
                      <Icon name="Settings" sx={{ fontSize: 18 }} />
                      Generar Nuevo
                    </button>
                  </div>
                </div>
              </div>

              {/* Sección: Ruta y Horarios */}
              <div className={TailwindStyles.formSection}>
                <h3 className="text-xl font-bold text-green-600 text-center mb-4">
                  <Icon name="Route" sx={{ mr: 1, verticalAlign: "middle", color: "#059669" }} />
                  Ruta y Horarios
                </h3>

                {/* Origen y Destino */}
                <div className={TailwindStyles.formGrid}>
                  <TextField
                    select
                    fullWidth
                    label="Ciudad de Salida"
                    value={formData.origen}
                    onChange={handleInputChange('origen')}
                    required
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
                          <Icon name="FlightTakeoff" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                    helperText={formData.tipo === 'internacional' 
                      ? "Ciudades de Colombia y del extranjero disponibles como origen"
                      : `Ciudades disponibles para vuelos ${formData.tipo}s`
                    }
                  >
                    {getCiudadesDisponibles('origen', formData.tipo).map((ciudad: string) => (
                      <MenuItem key={ciudad} value={ciudad}>
                        {ciudad}
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    select
                    fullWidth
                    label="Ciudad de Llegada"
                    value={formData.destino}
                    onChange={handleInputChange('destino')}
                    required
                    disabled={!formData.origen}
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
                          <Icon name="FlightLand" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                    helperText={formData.origen ? 
                      formData.tipo === 'internacional' 
                        ? (CIUDADES_COLOMBIANAS.includes(formData.origen) 
                          ? `Destinos internacionales desde ${formData.origen} (Colombia → Extranjero)`
                          : `Destinos internacionales desde ${formData.origen} (Extranjero → Colombia)`)
                        : `Destinos disponibles desde ${formData.origen}` 
                      : "Primero seleccione la ciudad de salida"
                    }
                  >
                    {getCiudadesDestinoFiltradas().map((ciudad: string) => (
                      <MenuItem key={ciudad} value={ciudad}>
                        {ciudad}
                      </MenuItem>
                    ))}
                  </TextField>
                </div>

                {/* Solo Fecha de Salida */}
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="Fecha de Salida"
                      value={formData.fechaSalida ? dayjs(formData.fechaSalida) : null}
                      onChange={(newValue: dayjs.Dayjs | null) => {
                        if (newValue) {
                          setFormData({ ...formData, fechaSalida: newValue.format("YYYY-MM-DD") });
                        } else {
                          setFormData({ ...formData, fechaSalida: "" });
                        }
                      }}
                      minDate={dayjs()}
                      enableAccessibleFieldDOMStructure={false}
                      slots={{
                        textField: DatePickerTextField
                      }}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          variant: "outlined" as const,
                          required: true,
                          placeholder: "Seleccione fecha de salida",
                          sx: {
                            '& .MuiOutlinedInput-root': {
                              borderRadius: '12px',
                              '& fieldset': {
                                borderRadius: '12px',
                              },
                            },
                          },
                          InputProps: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon name="CalendarToday" sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          },
                        }
                      }}
                    />
                  </LocalizationProvider>
                </div>

                {/* Hora de Salida y Duración */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <TimePicker
                      label="Hora de Salida (Local)"
                      value={formData.horaSalida ? dayjs(`2000-01-01T${formData.horaSalida}`) : null}
                      onChange={(newValue: dayjs.Dayjs | null) => {
                        if (newValue) {
                          setFormData({ ...formData, horaSalida: newValue.format("HH:mm") });
                        } else {
                          setFormData({ ...formData, horaSalida: "" });
                        }
                      }}
                      ampm={true}
                      enableAccessibleFieldDOMStructure={false}
                      slots={{
                        textField: DatePickerTextField
                      }}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          variant: "outlined" as const,
                          required: true,
                          placeholder: "Seleccione hora de salida",
                          helperText: `Hora local de ${formData.origen || 'la ciudad de origen'}`,
                          sx: {
                            '& .MuiOutlinedInput-root': {
                              borderRadius: '12px',
                              '& fieldset': {
                                borderRadius: '12px',
                              },
                            },
                          },
                          InputProps: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon name="Clock" sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          },
                        }
                      }}
                    />
                  </LocalizationProvider>

                  <TextField
                    fullWidth
                    label="Duración - Horas"
                    type="number"
                    value={formData.duracionHoras !== undefined ? formData.duracionHoras : ""}
                    onChange={handleInputChange('duracionHoras')}
                    inputProps={{ 
                      min: 0, 
                      max: 24,
                      step: 1
                    }}
                    placeholder="0"
                    required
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
                          <Icon name="Clock" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                    helperText="Horas de duración del vuelo (0-24)"
                  />

                  <TextField
                    fullWidth
                    label="Duración - Minutos"
                    type="number"
                    value={formData.duracionMinutos !== undefined ? formData.duracionMinutos : ""}
                    onChange={handleInputChange('duracionMinutos')}
                    inputProps={{ 
                      min: 0, 
                      max: 59,
                      step: 1
                    }}
                    placeholder="0"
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
                          <Icon name="Clock" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                    helperText="Minutos adicionales (0-59)"
                  />
                </div>

                {/* Información calculada automáticamente */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextField
                    fullWidth
                    label="Duración Total"
                    value={(() => {
                      const total = getDuracionTotalMinutos();
                      if (total === 0) return 'No calculada';
                      const hours = Math.floor(total / 60);
                      const minutes = total % 60;
                      return hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`;
                    })()}
                    InputProps={{
                      readOnly: true,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="Clock" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '12px',
                        '& fieldset': {
                          borderRadius: '12px',
                        },
                        backgroundColor: '#f8fafc',
                      },
                    }}
                    helperText="Calculado automáticamente"
                  />

                  <TextField
                    fullWidth
                    label="Hora de llegada local (destino)"
                    value={(() => {
                      const llegadaData = calcularLlegadaUTC();
                      if (!llegadaData || !formData.destino) return '';
                      
                      try {
                        const destTz = getTimezoneForCity(formData.destino);
                        if (!destTz) return 'Zona horaria no disponible';
                        
                        const llegadaUTC = dayjs.utc(`${llegadaData.fechaLlegadaUTC} ${llegadaData.horaLlegadaUTC}`);
                        const llegadaLocal = llegadaUTC.tz(destTz);
                        
                        return `${llegadaLocal.format('YYYY-MM-DD HH:mm')} (${formData.destino})`;
                      } catch (error) {
                        return 'Error calculando';
                      }
                    })()}
                    placeholder="Complete los campos anteriores para calcular"
                    InputProps={{ 
                      readOnly: true,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="FlightLand" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '12px',
                        '& fieldset': {
                          borderRadius: '12px',
                        },
                        backgroundColor: '#f8fafc',
                      },
                    }}
                    helperText="Se calcula con la zona horaria del destino"
                  />
                </div>
              </div>

              {/* Sección: Detalles del Vuelo */}
              <div className={TailwindStyles.formSection}>
                <h3 className="text-xl font-bold text-green-600 text-center mb-4">
                  <Icon name="Settings" sx={{ mr: 1, verticalAlign: "middle", color: "#059669" }} />
                  Detalles del Vuelo
                </h3>

                <div className={TailwindStyles.formGrid}>
                  {/* Precio */}
                  <TextField
                    fullWidth
                    label="Precio (COP)"
                    type="text"
                    value={formData.costo === 0 ? '' : formatPrice(formData.costo.toString())}
                    onChange={handleInputChange('costo')}
                    onKeyPress={(event) => {
                      // Solo permitir números
                      if (!/[0-9]/.test(event.key)) {
                        event.preventDefault();
                      }
                    }}
                    placeholder="0"
                    helperText="Máximo: $99.999.999,99 - Solo números permitidos"
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <span style={{ color: "#64748b", fontWeight: "bold" }}>$</span>
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '12px',
                        '& fieldset': {
                          borderRadius: '12px',
                        },
                      },
                    }}
                  />

                  {/* Capacidad de Asientos (Solo lectura) */}
                  <TextField
                    fullWidth
                    label="Capacidad de Asientos"
                    value={formData.asientosTotales}
                    InputProps={{ 
                      readOnly: true,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="Person" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '12px',
                        '& fieldset': {
                          borderRadius: '12px',
                        },
                        backgroundColor: '#f8fafc', // Fondo gris claro para indicar solo lectura
                      },
                    }}
                    helperText={`Generación automática: ${formData.tipo === 'nacional' ? 'Nacional (150 asientos)' : 'Internacional (250 asientos)'}`}
                  />
                </div>
              </div>

              {/* Botón de Envío */}
              <div className="flex justify-center pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className={cn(
                    "px-8 py-3 bg-gradient-to-r from-green-600 to-green-700",
                    "hover:from-green-700 hover:to-green-800",
                    "disabled:from-gray-400 disabled:to-gray-500",
                    "text-white font-semibold text-lg rounded-xl",
                    "shadow-lg hover:shadow-xl",
                    "transform hover:-translate-y-1 transition-all duration-200",
                    "disabled:transform-none disabled:cursor-not-allowed",
                    "flex items-center gap-2"
                  )}
                >
                  {loading ? (
                    <>
                      <div className={cn(TailwindStyles.loadingSpinner, "h-6 w-6")}></div>
                      Creando...
                    </>
                  ) : (
                    <>
                      <Icon name="FlightTakeoff" />
                      Crear Vuelo
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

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
