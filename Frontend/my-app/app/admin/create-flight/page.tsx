"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../src/contexts/AuthContext";
import { flightService, Flight } from "../../../src/services/flightService";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  AppBar,
  Toolbar,
  IconButton,
  Snackbar,
  Alert,
  Card,
  CardContent,
  Chip,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Icon } from "../../../src/components";
import GradientBackground from "../../../src/components/GradientBackground";
import FloatingElements from "../../../src/components/FloatingElements";
import AdminProfileGuard from "../../../src/components/AdminProfileGuard";

// Styled components similar al dashboard
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
  position: "relative",
  overflow: "visible",
}));

const StyledCard = styled(Card)(({ theme }) => ({
  backgroundColor: "rgba(255, 255, 255, 0.9)",
  backdropFilter: "blur(20px)",
  borderRadius: "16px",
  border: "1px solid rgba(226, 232, 240, 0.8)",
  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.1)",
  marginBottom: theme.spacing(3),
}));

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderBottom: "1px solid rgba(226, 232, 240, 0.8)",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
}));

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
  aerolinea: string;
}

export default function CreateFlightPage() {
  const router = useRouter();
  const { user, isAdmin, isRoot, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });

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
    costo: 0, // Se manejará como string vacío en el input
    estado: "disponible",
    asientosTotales: 150, // Nacional por defecto
    asientosDisponibles: 150,
    aerolinea: "VuelaVuela Airlines",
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
        // Verificar si el código ya existe en la base de datos
        const flights = await flightService.getAllFlights();
        const codeExists = flights.some(flight => flight.codigoVuelo === code);
        
        if (!codeExists) {
          return code;
        }
      } catch (error) {
        console.error('Error verificando códigos existentes:', error);
        // Si falla la verificación, usar el código generado
        return code;
      }
      
      attempts++;
    }
    
    // Fallback si no se pudo generar código único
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
      
      setSnackbar({
        open: true,
        message: `Código generado: ${uniqueCode}`,
        severity: "success"
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Error generando código único",
        severity: "error"
      });
    }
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
    
    if (!isAdmin && !isRoot) {
      router.push("/dashboard");
      return;
    }
  }, [user, isAdmin, isRoot, authLoading, router]);

  // Actualizar capacidad automáticamente cuando cambia el tipo de vuelo
  useEffect(() => {
    const capacity = formData.tipo === "nacional" ? 150 : 250;
    setFormData(prev => ({
      ...prev,
      asientosTotales: capacity,
      asientosDisponibles: capacity
    }));
  }, [formData.tipo]);

  const handleInputChange = (field: keyof FlightForm) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any
  ) => {
    const value = event.target.value;
    
    // Si cambia el tipo de vuelo, actualizar capacidad automáticamente
    if (field === 'tipo') {
      const capacity = value === "nacional" ? 150 : 250;
      setFormData(prev => ({
        ...prev,
        [field]: value,
        asientosTotales: capacity,
        asientosDisponibles: capacity
      }));
      return;
    }
    
    // Validar límite máximo para el precio (DECIMAL(10,2) = max 99999999.99)
    if (field === 'costo') {
      const numValue = value === '' ? 0 : Number(value);
      if (numValue > 99999999.99) {
        setSnackbar({
          open: true,
          message: "El precio no puede exceder $99.999.999,99",
          severity: "error"
        });
        return;
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: field === 'duracion' || field === 'asientosTotales' || field === 'asientosDisponibles' 
        ? Number(value) 
        : field === 'costo'
        ? (value === '' ? 0 : Number(value))
        : value
    }));

    // Auto-calcular asientos disponibles cuando se cambian los totales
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
      // Validar datos usando el servicio
      const validationErrors = flightService.validateFlightData(formData);
      if (validationErrors.length > 0) {
        throw new Error(validationErrors.join(', '));
      }

      // Crear vuelo usando el servicio
      await flightService.createFlight(formData);
      
      setSnackbar({
        open: true,
        message: "Vuelo creado exitosamente",
        severity: "success"
      });
      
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
        costo: 0, // Se mostrará como vacío en el input
        estado: "disponible",
        asientosTotales: 150, // Nacional por defecto
        asientosDisponibles: 150,
        aerolinea: "VuelaVuela Airlines",
      });
    } catch (error) {
      console.error("Error:", error);
      setSnackbar({
        open: true,
        message: error instanceof Error ? error.message : "Error al crear el vuelo",
        severity: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/dashboard");
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  if (!user || (!isAdmin && !isRoot)) {
    return null;
  }

  return (
    <AdminProfileGuard>
      <GradientBackground>
        <FloatingElements currentPage="login" />
        
        {/* Header */}
        <StyledAppBar position="fixed">
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              onClick={handleBack}
              sx={{ color: "#1976d2", mr: 2 }}
            >
              <Icon name="ArrowBack" />
            </IconButton>
            
            <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1 }}>
              <Icon name="Flight" sx={{ color: "#1976d2", mr: 1 }} />
              <Typography variant="h6" sx={{ color: "#1976d2", fontWeight: 600 }}>
                Sistema VuelaVuela
              </Typography>
            </Box>

            <Chip 
              label="Panel Administrativo" 
              sx={{ 
                backgroundColor: "rgba(25, 118, 210, 0.1)",
                color: "#1976d2",
                fontWeight: 500
              }} 
            />
          </Toolbar>
        </StyledAppBar>

        {/* Main Content */}
        <Container maxWidth="lg" sx={{ mt: 12, mb: 4 }}>
          <StyledPaper>
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" sx={{ color: "#1976d2", fontWeight: 700, mb: 1 }}>
                Crear Nuevo Vuelo
              </Typography>
              <Typography variant="subtitle1" sx={{ color: "#64748b" }}>
                Gestión de vuelos - Panel administrativo
              </Typography>
            </Box>

            <form onSubmit={handleSubmit}>
              {/* Información del Vuelo */}
              <StyledCard>
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                    <Icon name="FlightTakeoff" sx={{ color: "#1976d2", mr: 2 }} />
                    <Typography variant="h6" sx={{ color: "#1976d2", fontWeight: 600 }}>
                      Información del Vuelo
                    </Typography>
                  </Box>

                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, mb: 3 }}>
                    {/* Tipo de Vuelo */}
                    <FormControl fullWidth>
                      <InputLabel>Tipo de Vuelo</InputLabel>
                      <Select
                        value={formData.tipo}
                        label="Tipo de Vuelo"
                        onChange={handleInputChange('tipo')}
                      >
                        <MenuItem value="nacional">Nacional</MenuItem>
                        <MenuItem value="internacional">Internacional</MenuItem>
                      </Select>
                    </FormControl>

                    {/* Código de Vuelo */}
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <TextField
                        fullWidth
                        label="Número de Vuelo"
                        value={formData.codigoVuelo}
                        onChange={handleInputChange('codigoVuelo')}
                        placeholder="VV1234"
                        required
                      />
                      <Button
                        variant="outlined"
                        onClick={handleGenerateCode}
                        sx={{ minWidth: "auto", px: 2 }}
                      >
                        Generar
                      </Button>
                    </Box>
                  </Box>
                </CardContent>
              </StyledCard>

              {/* Ruta y Horarios */}
              <StyledCard>
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                    <Icon name="Route" sx={{ color: "#1976d2", mr: 2 }} />
                    <Typography variant="h6" sx={{ color: "#1976d2", fontWeight: 600 }}>
                      Ruta y Horarios
                    </Typography>
                  </Box>

                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, mb: 3 }}>
                    {/* Origen y Destino */}
                    <TextField
                      fullWidth
                      label="Ciudad de Salida"
                      value={formData.origen}
                      onChange={handleInputChange('origen')}
                      placeholder="Seleccionar ciudad de salida"
                      required
                    />
                    
                    <TextField
                      fullWidth
                      label="Ciudad de Llegada"
                      value={formData.destino}
                      onChange={handleInputChange('destino')}
                      placeholder="Seleccionar ciudad de llegada"
                      required
                    />
                  </Box>

                  {/* Fila de Fechas */}
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, mb: 3 }}>
                    <TextField
                      fullWidth
                      label="Fecha de Salida"
                      type="date"
                      value={formData.fechaSalida}
                      onChange={handleInputChange('fechaSalida')}
                      InputLabelProps={{ shrink: true }}
                      required
                    />

                    <TextField
                      fullWidth
                      label="Fecha de Llegada"
                      type="date"
                      value={formData.fechaLlegada}
                      onChange={handleInputChange('fechaLlegada')}
                      InputLabelProps={{ shrink: true }}
                      required
                    />
                  </Box>

                  {/* Fila de Tiempos y Duración */}
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" }, gap: 3 }}>
                    <TextField
                      fullWidth
                      label="Hora de Salida"
                      type="time"
                      value={formData.horaSalida}
                      onChange={handleInputChange('horaSalida')}
                      InputLabelProps={{ shrink: true }}
                      required
                    />

                    <TextField
                      fullWidth
                      label="Hora de Llegada"
                      type="time"
                      value={formData.horaLlegada}
                      onChange={handleInputChange('horaLlegada')}
                      InputLabelProps={{ shrink: true }}
                      required
                    />

                    <TextField
                      fullWidth
                      label="Duración (minutos)"
                      type="number"
                      value={formData.duracion}
                      onChange={handleInputChange('duracion')}
                      required
                    />
                  </Box>
                </CardContent>
              </StyledCard>

              {/* Detalles del Vuelo */}
              <StyledCard>
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                    <Icon name="Settings" sx={{ color: "#1976d2", mr: 2 }} />
                    <Typography variant="h6" sx={{ color: "#1976d2", fontWeight: 600 }}>
                      Detalles del Vuelo
                    </Typography>
                  </Box>

                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, mb: 3 }}>
                    {/* Precio */}
                    <TextField
                      fullWidth
                      label="Precio (COP)"
                      type="number"
                      value={formData.costo === 0 ? '' : formData.costo}
                      onChange={handleInputChange('costo')}
                      inputProps={{ step: "0.01", min: "0", max: "99999999.99" }}
                      placeholder="Ingrese el precio"
                      helperText="Máximo: $99.999.999,99"
                      required
                      sx={{
                        '& input[type=number]': {
                          MozAppearance: 'textfield'
                        },
                        '& input[type=number]::-webkit-outer-spin-button': {
                          WebkitAppearance: 'none',
                          margin: 0
                        },
                        '& input[type=number]::-webkit-inner-spin-button': {
                          WebkitAppearance: 'none',
                          margin: 0
                        }
                      }}
                    />

                    {/* Capacidad (Solo lectura - se establece automáticamente) */}
                    <TextField
                      fullWidth
                      label="Capacidad"
                      value={formData.asientosTotales}
                      InputProps={{ readOnly: true }}
                      helperText={`Automático: ${formData.tipo === 'nacional' ? 'Nacional (150)' : 'Internacional (250)'}`}
                    />
                  </Box>
                </CardContent>
              </StyledCard>

              {/* Botón de Crear Vuelo */}
              <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading}
                  sx={{
                    px: 6,
                    py: 2,
                    fontSize: "1.1rem",
                    fontWeight: 600,
                    borderRadius: "12px",
                    background: "linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)",
                    boxShadow: "0 4px 16px rgba(25, 118, 210, 0.3)",
                    "&:hover": {
                      background: "linear-gradient(45deg, #1565c0 30%, #1976d2 90%)",
                      boxShadow: "0 6px 20px rgba(25, 118, 210, 0.4)",
                    }
                  }}
                >
                  <Icon name="FlightTakeoff" sx={{ mr: 1 }} />
                  {loading ? "Creando..." : "Crear Vuelo"}
                </Button>
              </Box>
            </form>
          </StyledPaper>
        </Container>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </GradientBackground>
    </AdminProfileGuard>
  );
}