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
import { Icon } from "../../../src/components";
import { TailwindStyles, cn } from "../../../src/styles/tailwind-components";

interface FlightForm {
  tipo: "nacional" | "internacional";
  codigoVuelo: string;
  origen: string;
  destino: string;
  fechaSalida: string;
  horaSalida: string;
  fechaLlegada: string;
  horaLlegada: string;
  duracion: number;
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
    fechaLlegada: "",
    horaLlegada: "",
    duracion: 0,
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

  const handleGenerateCode = async () => {
    try {
      const uniqueCode = await generateUniqueFlightCode();
      setFormData(prev => ({
        ...prev,
        codigoVuelo: uniqueCode
      }));
      
      setShowSuccess(true);
      setErrorMessage(`Código generado: ${uniqueCode}`);
    } catch (error) {
      setShowError(true);
      setErrorMessage("Error generando código único");
    }
  };

  // Verificar acceso de admin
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
  }, [user, isAdmin, authLoading, router]);

  // Actualizar capacidad automáticamente cuando cambia el tipo de vuelo
  useEffect(() => {
    const capacity = formData.tipo === "nacional" ? 150 : 250;
    setFormData(prev => ({
      ...prev,
      asientosTotales: capacity,
      asientosDisponibles: capacity
    }));
  }, [formData.tipo]);

  // Calcular duración automáticamente cuando cambian las fechas y horas
  useEffect(() => {
    const calculateDuration = () => {
      if (formData.fechaSalida && formData.horaSalida && formData.fechaLlegada && formData.horaLlegada) {
        try {
          // Crear objetos Date para salida y llegada
          const salidaDateTime = new Date(`${formData.fechaSalida}T${formData.horaSalida}:00`);
          const llegadaDateTime = new Date(`${formData.fechaLlegada}T${formData.horaLlegada}:00`);
          
          // Verificar que las fechas sean válidas
          if (isNaN(salidaDateTime.getTime()) || isNaN(llegadaDateTime.getTime())) {
            console.warn('Fechas u horas inválidas para calcular duración');
            return;
          }
          
          // Verificar que la llegada sea después de la salida
          if (llegadaDateTime <= salidaDateTime) {
            console.warn('La fecha/hora de llegada debe ser posterior a la de salida');
            setFormData(prev => ({ ...prev, duracion: 0 }));
            return;
          }
          
          // Calcular diferencia en milisegundos y convertir a minutos
          const diferenciaMilisegundos = llegadaDateTime.getTime() - salidaDateTime.getTime();
          const duracionMinutos = Math.round(diferenciaMilisegundos / (1000 * 60));
          
          console.log('Duración calculada:', duracionMinutos, 'minutos');
          
          setFormData(prev => ({
            ...prev,
            duracion: duracionMinutos
          }));
        } catch (error) {
          console.error('Error calculando duración:', error);
          setFormData(prev => ({ ...prev, duracion: 0 }));
        }
      } else {
        // Si falta algún dato, resetear duración
        setFormData(prev => ({ ...prev, duracion: 0 }));
      }
    };

    calculateDuration();
  }, [formData.fechaSalida, formData.horaSalida, formData.fechaLlegada, formData.horaLlegada]);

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
      // Validación adicional para fechas y horas
      if (formData.fechaSalida && formData.horaSalida && formData.fechaLlegada && formData.horaLlegada) {
        const salidaDateTime = new Date(`${formData.fechaSalida}T${formData.horaSalida}:00`);
        const llegadaDateTime = new Date(`${formData.fechaLlegada}T${formData.horaLlegada}:00`);
        
        if (llegadaDateTime <= salidaDateTime) {
          throw new Error('La fecha y hora de llegada debe ser posterior a la fecha y hora de salida');
        }
        
        if (formData.duracion <= 0) {
          throw new Error('La duración del vuelo debe ser mayor a 0 minutos');
        }
      }

      const validationErrors = flightService.validateFlightData(formData);
      if (validationErrors.length > 0) {
        throw new Error(validationErrors.join(', '));
      }

      await flightService.createFlight(formData);
      
      setShowSuccess(true);
      setErrorMessage("Vuelo creado exitosamente");
      
      // Limpiar formulario
      setFormData({
        tipo: "nacional",
        codigoVuelo: "",
        origen: "",
        destino: "",
        fechaSalida: "",
        horaSalida: "",
        fechaLlegada: "",
        horaLlegada: "",
        duracion: 0,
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

                  {/* Código de Vuelo */}
                  <div className="flex gap-2">
                    <TextField
                      fullWidth
                      label="Código de Vuelo"
                      value={formData.codigoVuelo}
                      onChange={handleInputChange('codigoVuelo')}
                      placeholder="VV1234"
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
                            <Icon name="Badge" sx={{ color: "#64748b" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleGenerateCode}
                      className={cn(
                        "px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl",
                        "font-medium transition-all duration-200 whitespace-nowrap shadow-lg hover:shadow-xl"
                      )}
                    >
                      Generar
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

                {/* Fechas */}
                <div className={TailwindStyles.formGrid}>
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

                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="Fecha de Llegada"
                      value={formData.fechaLlegada ? dayjs(formData.fechaLlegada) : null}
                      onChange={(newValue: dayjs.Dayjs | null) => {
                        if (newValue) {
                          setFormData({ ...formData, fechaLlegada: newValue.format("YYYY-MM-DD") });
                        } else {
                          setFormData({ ...formData, fechaLlegada: "" });
                        }
                      }}
                      minDate={formData.fechaSalida ? dayjs(formData.fechaSalida) : dayjs()}
                      enableAccessibleFieldDOMStructure={false}
                      slots={{
                        textField: DatePickerTextField
                      }}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          variant: "outlined" as const,
                          required: true,
                          placeholder: "Seleccione fecha de llegada",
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

                {/* Horas y Duración */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <TimePicker
                      label="Hora de Salida"
                      value={formData.horaSalida ? dayjs(`2000-01-01T${formData.horaSalida}`) : null}
                      onChange={(newValue: dayjs.Dayjs | null) => {
                        if (newValue) {
                          const nuevaHoraSalida = newValue.format("HH:mm");
                          setFormData({ ...formData, horaSalida: nuevaHoraSalida });
                          
                          // Si es el mismo día y ya hay una hora de llegada, verificar que siga siendo válida
                          if (formData.fechaSalida && formData.fechaLlegada && formData.horaLlegada && 
                              formData.fechaSalida === formData.fechaLlegada) {
                            const horaSalida = dayjs(`2000-01-01T${nuevaHoraSalida}`);
                            const horaLlegada = dayjs(`2000-01-01T${formData.horaLlegada}`);
                            
                            if (horaLlegada.isBefore(horaSalida) || horaLlegada.isSame(horaSalida)) {
                              // Limpiar la hora de llegada si ya no es válida
                              setFormData(prev => ({ ...prev, horaSalida: nuevaHoraSalida, horaLlegada: "" }));
                            }
                          }
                        } else {
                          setFormData({ ...formData, horaSalida: "" });
                        }
                      }}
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
                          helperText: formData.fechaSalida && formData.fechaLlegada && formData.fechaSalida === formData.fechaLlegada
                                     ? "La hora de llegada debe ser posterior a esta hora"
                                     : "Hora de inicio del vuelo",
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

                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <TimePicker
                      label="Hora de Llegada"
                      value={formData.horaLlegada ? dayjs(`2000-01-01T${formData.horaLlegada}`) : null}
                      onChange={(newValue: dayjs.Dayjs | null) => {
                        if (newValue) {
                          const nuevaHoraLlegada = newValue.format("HH:mm");
                          
                          // Verificar si es el mismo día y la hora de llegada es menor a la de salida
                          if (formData.fechaSalida && formData.fechaLlegada && formData.horaSalida && 
                              formData.fechaSalida === formData.fechaLlegada) {
                            const horaSalida = dayjs(`2000-01-01T${formData.horaSalida}`);
                            const horaLlegada = dayjs(`2000-01-01T${nuevaHoraLlegada}`);
                            
                            if (horaLlegada.isBefore(horaSalida) || horaLlegada.isSame(horaSalida)) {
                              // No actualizar si la hora es menor o igual
                              setShowError(true);
                              setErrorMessage("La hora de llegada debe ser posterior a la hora de salida en el mismo día");
                              return;
                            }
                          }
                          
                          setFormData({ ...formData, horaLlegada: nuevaHoraLlegada });
                        } else {
                          setFormData({ ...formData, horaLlegada: "" });
                        }
                      }}
                      enableAccessibleFieldDOMStructure={false}
                      slots={{
                        textField: DatePickerTextField
                      }}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          variant: "outlined" as const,
                          required: true,
                          placeholder: "Seleccione hora de llegada",
                          error: Boolean(formData.fechaSalida && formData.fechaLlegada && formData.horaSalida && formData.horaLlegada &&
                                        formData.fechaSalida === formData.fechaLlegada &&
                                        dayjs(`2000-01-01T${formData.horaLlegada}`).isBefore(dayjs(`2000-01-01T${formData.horaSalida}`))),
                          helperText: (() => {
                            // Solo mostrar ayuda si las fechas son del mismo día
                            if (formData.fechaSalida && formData.fechaLlegada && formData.fechaSalida === formData.fechaLlegada) {
                              if (formData.horaSalida && formData.horaLlegada) {
                                const horaSalida = dayjs(`2000-01-01T${formData.horaSalida}`);
                                const horaLlegada = dayjs(`2000-01-01T${formData.horaLlegada}`);
                                
                                if (horaLlegada.isBefore(horaSalida) || horaLlegada.isSame(horaSalida)) {
                                  return "La hora de llegada debe ser posterior a la de salida";
                                }
                              }
                              if (formData.horaSalida) {
                                return `Debe ser posterior a ${formData.horaSalida}`;
                              }
                              return "Mismo día que la salida";
                            }
                            return "Hora de finalización del vuelo";
                          })(),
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
                    label="Duración del Vuelo"
                    value={`${formData.duracion} min (${formatDuration(formData.duracion)})`}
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
                        backgroundColor: '#f8fafc', // Fondo gris claro para indicar solo lectura
                      },
                    }}
                    helperText="Calculado automáticamente basado en fechas y horas de salida/llegada"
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
                    placeholder="0"
                    helperText="Máximo: $99.999.999,99"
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
                
                {/* Información sobre el sistema de asientos */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4">
                  <div className="flex items-start gap-3">
                    <Icon name="Info" sx={{ color: "#3b82f6", marginTop: "2px" }} />
                    <div>
                      <h4 className="font-semibold text-blue-800 mb-1">Sistema de Asientos Automático</h4>
                      <p className="text-blue-700 text-sm leading-relaxed">
                        Los asientos se generarán automáticamente al crear el vuelo:
                      </p>
                      <ul className="text-blue-700 text-sm mt-2 space-y-1">
                        <li>• <strong>Vuelos Nacionales:</strong> 150 asientos (25 filas × 6 asientos: A-F)</li>
                        <li>• <strong>Vuelos Internacionales:</strong> 250 asientos (42 filas × 6 asientos: A-F)</li>
                        <li>• <strong>Estados:</strong> Disponible, Reservado, Ocupado</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Información sobre el cálculo automático de duración */}
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 mt-4">
                  <div className="flex items-start gap-3">
                    <Icon name="Clock" sx={{ color: "#10b981", marginTop: "2px" }} />
                    <div>
                      <h4 className="font-semibold text-green-800 mb-1">Cálculo Automático de Duración</h4>
                      <p className="text-green-700 text-sm leading-relaxed">
                        La duración del vuelo se calcula automáticamente considerando:
                      </p>
                      <ul className="text-green-700 text-sm mt-2 space-y-1">
                        <li>• <strong>Fecha y hora de salida:</strong> Punto de inicio del vuelo</li>
                        <li>• <strong>Fecha y hora de llegada:</strong> Punto de finalización del vuelo</li>
                        <li>• <strong>Cálculo en tiempo real:</strong> Se actualiza automáticamente al cambiar horarios</li>
                        <li>• <strong>Formato legible:</strong> Muestra horas y minutos (ej: 2h 30min)</li>
                      </ul>
                    </div>
                  </div>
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
