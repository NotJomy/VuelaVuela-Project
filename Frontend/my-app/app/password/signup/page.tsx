"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Autocomplete from "@mui/material/Autocomplete";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Fade from "@mui/material/Fade";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import { styled } from "@mui/material/styles";
import PersonIcon from "@mui/icons-material/Person";
import BadgeIcon from "@mui/icons-material/Badge";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PublicIcon from "@mui/icons-material/Public";
import WcIcon from "@mui/icons-material/Wc";
import HomeIcon from "@mui/icons-material/Home";
import EmailIcon from "@mui/icons-material/Email";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import PersonAddIcon from "@mui/icons-material/PersonAdd";

// Lista de países
const countryList: string[] = [
  "Argentina", "Bolivia", "Brasil", "Chile", "Colombia", "Costa Rica", "Cuba", "Ecuador", "El Salvador", "España", "Estados Unidos", "Guatemala", "Honduras", "México", "Nicaragua", "Panamá", "Paraguay", "Perú", "Portugal", "Puerto Rico", "República Dominicana", "Uruguay", "Venezuela"
];

const today = new Date();
const maxDate = today.toISOString().split('T')[0];
const minDate = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate()).toISOString().split('T')[0];

const formSchema = z.object({
  firstName: z.string().min(2, "Ingrese sus nombres"),
  lastName: z.string().min(2, "Ingrese sus apellidos"),
  idNumber: z.string().min(6, "Ingrese su número de cédula"),
  birthDate: z.string().refine(
    (val) => {
      if (!val) return false;
      const date = new Date(val);
      return date <= today && date >= new Date(minDate);
    },
    {
      message: `Ingrese una fecha de nacimiento válida`
    }
  ),
  birthCountry: z.string().min(2, "Seleccione su país de nacimiento"),
  gender: z.string().min(1, "Seleccione su género"),
  address: z.string().min(2, "Ingrese su dirección de facturación"),
  email: z.string().email("Ingrese un email válido"),
  username: z.string().min(2, "Ingrese un nombre de usuario"),
  password: z.string().min(6, "Ingrese una contraseña de al menos 6 caracteres"),
});

type FormSchema = z.infer<typeof formSchema>;

// Styled components for better visual appeal
const GradientBackground = styled(Box)({
  background: "linear-gradient(135deg, #058ED0 0%, #0369a1 50%, #1e40af 100%)",
  position: "relative",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><defs><pattern id=\"grain\" width=\"100\" height=\"100\" patternUnits=\"userSpaceOnUse\"><circle cx=\"50\" cy=\"50\" r=\"0.5\" fill=\"%23ffffff\" opacity=\"0.1\"/></pattern></defs><rect width=\"100\" height=\"100\" fill=\"url(%23grain)\"/></svg>') repeat",
    pointerEvents: "none",
  },
});

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  background: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  position: "relative",
  overflow: "hidden",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "4px",
    background: "linear-gradient(90deg, #058ED0, #fbbf24, #058ED0)",
  },
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(248, 250, 252, 0.8)",
    borderRadius: "12px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(248, 250, 252, 1)",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(5, 142, 208, 0.15)",
    },
    "&.Mui-focused": {
      backgroundColor: "white",
      boxShadow: "0 6px 20px rgba(5, 142, 208, 0.25)",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#64748b",
    "&.Mui-focused": {
      color: "#058ED0",
    },
  },
}));

const AnimatedButton = styled(Button)(({ theme }) => ({
  borderRadius: "12px",
  padding: "12px 32px",
  textTransform: "none",
  fontSize: "1.1rem",
  fontWeight: "600",
  background: "linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)",
  transition: "all 0.3s ease",
  "&:hover": {
    background: "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
    transform: "translateY(-2px)",
    boxShadow: "0 8px 25px rgba(30, 58, 138, 0.4)",
  },
  "&:disabled": {
    background: "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)",
    transform: "none",
    boxShadow: "none",
  },
}));

export default function SignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      idNumber: "",
      birthDate: "",
      birthCountry: "",
      gender: "",
      address: "",
      email: "",
      username: "",
      password: "",
    },
    mode: "onChange",
    reValidateMode: "onBlur"
  });

  async function onSubmit(values: FormSchema) {
    setIsLoading(true);
    console.log(values);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsLoading(false);
    
    // aquí puedes manejar el envío real
  }

  const isFormFilled = [
    form.watch("firstName"),
    form.watch("lastName"),
    form.watch("idNumber"),
    form.watch("birthDate"),
    form.watch("birthCountry"),
    form.watch("gender"), 
    form.watch("address"),
    form.watch("email"),
    form.watch("username"),
    form.watch("password")
  ].every((v) => v?.trim().length > 0);

  return (
    <GradientBackground
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        py: 4,
      }}
    >
      {/* Floating elements for visual interest */}
      <Box
        sx={{
          position: "absolute",
          top: "8%",
          left: "8%",
          opacity: 0.1,
          animation: "float 6s ease-in-out infinite",
        }}
      >
        <FlightTakeoffIcon sx={{ fontSize: 60, color: "white" }} />
      </Box>
      <Box
        sx={{
          position: "absolute",
          top: "75%",
          right: "10%",
          opacity: 0.1,
          animation: "float 8s ease-in-out infinite reverse",
        }}
      >
        <PersonAddIcon sx={{ fontSize: 50, color: "white" }} />
      </Box>

      {/* Enhanced Header */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          background: "linear-gradient(135deg, rgba(30, 58, 138, 0.95) 0%, rgba(30, 64, 175, 0.95) 100%)",
          backdropFilter: "blur(10px)",
          py: 2.5,
          px: 4,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <Fade in timeout={1000}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                backgroundColor: "#fbbf24",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(251, 191, 36, 0.3)",
              }}
            >
              <FlightTakeoffIcon sx={{ color: "#1e3a8a", fontSize: 24 }} />
            </Box>
            <Typography
              variant="h5"
              sx={{
                color: "white",
                fontWeight: "bold",
                letterSpacing: "0.05em",
                textShadow: "0 2px 4px rgba(0, 0, 0, 0.3)",
              }}
            >
              VUELAVUELA
            </Typography>
          </Box>
        </Fade>
        <Fade in timeout={1200}>
          <Box sx={{ display: "flex", gap: 3 }}>
            <Typography
              sx={{
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "1.125rem",
                cursor: "pointer",
                transition: "all 0.3s ease",
                "&:hover": {
                  color: "white",
                  textShadow: "0 2px 4px rgba(0, 0, 0, 0.3)",
                },
              }}
            >
              Iniciar Sesión
            </Typography>
            <Typography
              sx={{
                color: "#fbbf24",
                fontSize: "1.125rem",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.3s ease",
                "&:hover": {
                  textShadow: "0 0 8px rgba(251, 191, 36, 0.8)",
                },
              }}
            >
              Registrarse
            </Typography>
          </Box>
        </Fade>
      </Box>
      {/* Main Content */}
      <Container maxWidth="lg" sx={{ mt: 8, zIndex: 1 }}>
        <Fade in timeout={1500}>
          <StyledPaper elevation={0}>
            {/* Logo Section */}
            <Box
              sx={{
                mb: 4,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  background: "linear-gradient(135deg, #058ED0 0%, #0369a1 100%)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 25px rgba(5, 142, 208, 0.3)",
                  animation: "pulse 2s ease-in-out infinite",
                }}
              >
                <PersonAddIcon sx={{ fontSize: 40, color: "white" }} />
              </Box>
              <Typography
                variant="h4"
                sx={{
                  color: "#1f2937",
                  fontWeight: "bold",
                  letterSpacing: "0.05em",
                  textAlign: "center",
                  background: "linear-gradient(135deg, #1f2937 0%, #374151 100%)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                VUELAVUELA
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: "#64748b",
                  textAlign: "center",
                  fontSize: "1.1rem",
                }}
              >
                Crea tu cuenta y comienza a volar
              </Typography>
            </Box>

            {/* Registration Form */}
            <Box
              component="form"
              onSubmit={form.handleSubmit(onSubmit)}
              sx={{
                width: "100%",
                maxWidth: 800,
                mx: "auto",
              }}
            >
              <Grid container spacing={3}>
                {/* Primera fila */}
                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <StyledTextField
                    fullWidth
                    label="Cédula"
                    variant="outlined"
                    {...form.register("idNumber")}
                    error={!!form.formState.errors.idNumber}
                    helperText={form.formState.errors.idNumber?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <BadgeIcon sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <StyledTextField 
                    fullWidth
                    label="Nombres"
                    variant="outlined"
                    {...form.register("firstName")}
                    error={!!form.formState.errors.firstName}
                    helperText={form.formState.errors.firstName?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* Segunda fila */}
                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <StyledTextField
                    fullWidth
                    label="Apellidos"
                    variant="outlined"
                    {...form.register("lastName")}
                    error={!!form.formState.errors.lastName}
                    helperText={form.formState.errors.lastName?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <StyledTextField
                    fullWidth
                    label="Fecha de Nacimiento"
                    type="date"
                    variant="outlined"
                    {...form.register("birthDate")}
                    error={!!form.formState.errors.birthDate}
                    helperText={form.formState.errors.birthDate?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarTodayIcon sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                    InputLabelProps={{
                      shrink: true,
                    }}
                  />
                </Grid>

                {/* Tercera fila */}
                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <Autocomplete
                    options={countryList}
                    autoHighlight
                    getOptionLabel={(option) => option}
                    value={form.watch("birthCountry") || null}
                    onChange={(_, value) => form.setValue("birthCountry", value || "")}
                    renderInput={(params) => (
                      <StyledTextField
                        {...params}
                        label="País de nacimiento"
                        placeholder="Escribe para buscar..."
                        variant="outlined"
                        error={!!form.formState.errors.birthCountry}
                        helperText={form.formState.errors.birthCountry?.message}
                        InputProps={{
                          ...params.InputProps,
                          startAdornment: (
                            <InputAdornment position="start">
                              <PublicIcon sx={{ color: "#64748b" }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <StyledTextField
                    fullWidth
                    label="Género"
                    select
                    variant="outlined"
                    value={form.watch("gender") || ""}
                    onChange={(e) => form.setValue("gender", e.target.value)}
                    error={!!form.formState.errors.gender}
                    helperText={form.formState.errors.gender?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <WcIcon sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  >
                    <MenuItem value="">Seleccione...</MenuItem>
                    <MenuItem value="Masculino">Masculino</MenuItem>
                    <MenuItem value="Femenino">Femenino</MenuItem>
                    <MenuItem value="Otro">Otro</MenuItem>
                  </StyledTextField>
                </Grid>

                {/* Cuarta fila */}
                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <StyledTextField
                    fullWidth
                    label="Dirección de Facturación"
                    variant="outlined"
                    {...form.register("address")}
                    error={!!form.formState.errors.address}
                    helperText={form.formState.errors.address?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <HomeIcon sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* Quinta fila */}
                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <StyledTextField
                    fullWidth
                    label="Correo Electrónico"
                    type="email"
                    variant="outlined"
                    {...form.register("email")}
                    error={!!form.formState.errors.email}
                    helperText={form.formState.errors.email?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* Sexta fila */}
                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <StyledTextField
                    fullWidth
                    label="Usuario"
                    variant="outlined"
                    {...form.register("username")}
                    error={!!form.formState.errors.username}
                    helperText={form.formState.errors.username?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <AccountCircleIcon sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <StyledTextField
                    fullWidth
                    label="Contraseña"
                    type={showPassword ? "text" : "password"}
                    variant="outlined"
                    {...form.register("password")}
                    error={!!form.formState.errors.password}
                    helperText={form.formState.errors.password?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockIcon sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            sx={{ color: "#64748b" }}
                          >
                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* Botón de envío */}
                <Grid size={{ xs: 12, sm: 6 }} component="div">
                  <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                    <AnimatedButton
                      type="submit"
                      variant="contained"
                      disabled={!isFormFilled || isLoading}
                      sx={{
                        px: 6,
                        py: 1.5,
                      }}
                    >
                      {isLoading ? (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Box
                            sx={{
                              width: 20,
                              height: 20,
                              border: "2px solid transparent",
                              borderTop: "2px solid white",
                              borderRadius: "50%",
                              animation: "spin 1s linear infinite",
                            }}
                          />
                          Registrando...
                        </Box>
                      ) : (
                        "Crear Cuenta"
                      )}
                    </AnimatedButton>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </StyledPaper>
        </Fade>
      </Container>

      {/* CSS Animations */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </GradientBackground>
  );
}

