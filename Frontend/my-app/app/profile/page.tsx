"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../src/contexts/AuthContext";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Avatar,
  Divider,
  IconButton,
  InputAdornment,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Fade,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Icon } from "../../src/components";
import { apiService } from "../../src/services/api";
import GradientBackground from "../../src/components/GradientBackground";
import FloatingElements from "../../src/components/FloatingElements";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import LinearProgress from "@mui/material/LinearProgress";

// Función para validar fortaleza de contraseña según NIST
const validatePassword = (password: string) => {
  if (!password) return { strength: 'none', score: 0, message: '', color: '#e5e7eb' };
  
  const length = password.length;
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSymbols = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  if (length >= 1 && length <= 4) {
    return { 
      strength: 'very-weak', 
      score: 20, 
      message: 'Muy débil - Usa al menos 8 caracteres',
      color: '#ef4444'
    };
  } else if (length >= 4 && length <= 11) {
    const hasAllRequirements = hasLowercase && hasUppercase && hasNumbers && hasSymbols;
    if (hasAllRequirements) {
      return { 
        strength: 'good', 
        score: 70, 
        message: 'Buena - Cumple los requisitos básicos',
        color: '#FFD731'
      };
    } else {
      return { 
        strength: 'weak', 
        score: 40, 
        message: 'Débil - Falta mayúsculas, minúsculas, números o símbolos',
        color: '#f97316'
      };
    }
  } else if (length >= 12 && length <= 15) {
    const hasAllRequirements = hasLowercase && hasUppercase && hasNumbers && hasSymbols;
    if (hasAllRequirements) {
      return { 
        strength: 'strong', 
        score: 85, 
        message: 'Fuerte - Excelente longitud y complejidad',
        color: '#22c55e'
      };
    } else {
      return { 
        strength: 'decent', 
        score: 60, 
        message: 'Decente - Buena longitud, falta complejidad',
        color: '#eab308'
      };
    }
  } else if (length >= 16) {
    const hasAllRequirements = hasLowercase && hasUppercase && hasNumbers && hasSymbols;
    if (hasAllRequirements) {
      return { 
        strength: 'very-strong', 
        score: 100, 
        message: 'Muy fuerte - Cumple todos los requisitos',
        color: '#22c55e'
      };
    } else {
      return { 
        strength: 'decent', 
        score: 70, 
        message: 'Buena longitud - Falta mayúsculas, minúsculas, números o símbolos',
        color: '#eab308'
      };
    }
  }
  
  return { strength: 'none', score: 0, message: '', color: '#e5e7eb' };
};

// Componente para mostrar la fortaleza de la contraseña
const PasswordStrengthIndicator = ({ password }: { password: string }) => {
  const { score, message, color } = validatePassword(password);
  
  if (!password) return null;
  
  return (
    <Box sx={{ mt: 1 }}>
      <LinearProgress
        variant="determinate"
        value={score}
        sx={{
          height: 8,
          borderRadius: 4,
          backgroundColor: '#f1f5f9',
          '& .MuiLinearProgress-bar': {
            backgroundColor: color,
            borderRadius: 4,
          },
        }}
      />
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          mt: 0.5,
          color: color,
          fontWeight: 500,
          fontSize: '0.75rem',
        }}
      >
        {message}
      </Typography>
    </Box>
  );
};

// Styled components similar to signup page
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

const ProfileSection = styled(Box)(({ theme }) => ({
  marginBottom: theme.spacing(3),
  padding: theme.spacing(2),
  borderRadius: "16px",
  backgroundColor: "rgba(248, 250, 252, 0.6)",
  border: "1px solid rgba(226, 232, 240, 0.8)",
}));

const EditableField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: "12px",
    "& fieldset": {
      borderColor: "rgba(148, 163, 184, 0.3)",
    },
    "&:hover fieldset": {
      borderColor: "rgba(59, 130, 246, 0.5)",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#3b82f6",
    },
  },
}));

const ReadOnlyField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(241, 245, 249, 0.8)",
    borderRadius: "12px",
    "& fieldset": {
      borderColor: "rgba(148, 163, 184, 0.2)",
    },
    "& input": {
      color: "rgba(71, 85, 105, 0.8)",
    },
  },
}));

const ActionButton = styled(Button)(({ theme }) => ({
  borderRadius: "12px",
  padding: "12px 24px",
  textTransform: "none",
  fontWeight: 600,
  fontSize: "16px",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.2)",
  },
}));

interface UserData {
  idcliente?: number;
  idadmin?: number;
  cedula: number;
  usuario: string;
  nombre: string;
  apellido: string;
  correo: string;
  fechaNacimiento: string;
  genero: string;
  direccionFacturacion: string;
  pais: string;
  estado?: string;
  ciudad?: string;
  imagen?: string | null;
  activo?: boolean;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editedData, setEditedData] = useState<Partial<UserData>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [changePasswordDialog, setChangePasswordDialog] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [passwordValidationErrors, setPasswordValidationErrors] = useState<string[]>([]);

  // Función para cargar datos completos del usuario desde la API
  const loadUserData = async () => {
    if (!user) {
      router.push("/password/login");
      return;
    }

    setLoading(true);
    try {
      // Cargar datos completos del usuario desde la API en lugar del contexto
      let userId: number;
      let apiEndpoint: string;
      
      if (user.rol === 'cliente') {
        userId = Number(user.id || user.idcliente);
        apiEndpoint = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/clientes/${userId}`;
      } else if (user.rol === 'admin') {
        userId = Number(user.id || user.idadmin);
        apiEndpoint = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/admins/${userId}`;
      } else {
        // Para root u otros roles, usar los datos del contexto
        setUserData(user as UserData);
        setLoading(false);
        return;
      }

      console.log('🔍 Cargando datos completos del usuario desde:', apiEndpoint);
      
      const response = await fetch(apiEndpoint, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('vuelavuela_token') || localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        const completeUserData = await response.json();
        console.log('✅ Datos completos del usuario cargados:', completeUserData);
        console.log('🏠 Dirección de facturación específica:', completeUserData.direccionFacturacion || completeUserData.direccionfacturacion);
        console.log('📋 Todos los campos del usuario:', Object.keys(completeUserData));
        
        // Procesar imagen si está en formato Buffer
        if (completeUserData.imagen && Array.isArray(completeUserData.imagen?.data)) {
          // Convertir Buffer a base64
          const buffer = completeUserData.imagen.data;
          const base64String = btoa(String.fromCharCode.apply(null, buffer));
          completeUserData.imagen = base64String;
        }
        
        // Normalizar el campo de dirección de facturación (PostgreSQL puede devolver nombres en minúsculas)
        if (!completeUserData.direccionFacturacion && completeUserData.direccionfacturacion) {
          completeUserData.direccionFacturacion = completeUserData.direccionfacturacion;
          console.log('📝 Normalizando direccionFacturacion desde direccionfacturacion');
        }
        
        // Normalizar otros campos que podrían tener problemas de case
        const fieldMappings: { [key: string]: string } = {
          'idcliente': 'idcliente',
          'idadmin': 'idadmin',
          'fechanacimiento': 'fechaNacimiento',
          'direccionfacturacion': 'direccionFacturacion'
        };
        
        Object.keys(fieldMappings).forEach(lowerField => {
          const camelField = fieldMappings[lowerField];
          if (!completeUserData[camelField] && completeUserData[lowerField]) {
            completeUserData[camelField] = completeUserData[lowerField];
            console.log(`📝 Normalizando ${camelField} desde ${lowerField}`);
          }
        });
        
        console.log('📦 Datos finales normalizados:', completeUserData);
        setUserData(completeUserData as UserData);
      } else {
        console.warn('⚠️ No se pudieron cargar datos completos, usando datos del contexto');
        // Fallback: usar los datos del contexto de autenticación
        setUserData(user as UserData);
      }
    } catch (error) {
      console.error('❌ Error cargando datos del usuario:', error);
      // Fallback: usar los datos del contexto de autenticación
      setUserData(user as UserData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserData();
  }, [user, router]);

  const handleEditToggle = () => {
    if (editMode) {
      // Cancel edit
      setEditedData({});
      setImageFile(null);
      setImagePreview(null);
    } else {
      // Start edit
      setEditedData({
        nombre: userData?.nombre || "",
        apellido: userData?.apellido || "",
        direccionFacturacion: userData?.direccionFacturacion || (userData as any)?.direccionfacturacion || "",
      });
    }
    setEditMode(!editMode);
  };

  const handleInputChange = (field: keyof UserData, value: string) => {
    // Limpiar error de validación previo para este campo
    setValidationErrors(prev => ({
      ...prev,
      [field]: ''
    }));
    
    // Validación para nombres y apellidos - solo letras, espacios y acentos
    if ((field === 'nombre' || field === 'apellido') && value) {
      const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/;
      if (!namePattern.test(value)) {
        // Mostrar error pero no actualizar el valor
        setValidationErrors(prev => ({
          ...prev,
          [field]: `El ${field} solo puede contener letras y espacios`
        }));
        return;
      }
    }
    
    setEditedData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveChanges = async () => {
    if (!userData) return;

    setSaving(true);
    try {
      // Crear objeto con solo los campos que han sido editados
      const updateData: any = { ...editedData };
      
      // Manejar imagen solo si hay una nueva imagen seleccionada
      if (imageFile) {
        const reader = new FileReader();
        const imageBase64 = await new Promise((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(imageFile);
        });
        updateData.imagen = imageBase64;
      }

      // Validaciones adicionales antes de enviar
      if (updateData.nombre) {
        const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
        if (!namePattern.test(updateData.nombre)) {
          setShowError(true);
          setErrorMessage("El nombre solo puede contener letras y espacios");
          setSaving(false);
          return;
        }
      }

      if (updateData.apellido) {
        const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
        if (!namePattern.test(updateData.apellido)) {
          setShowError(true);
          setErrorMessage("El apellido solo puede contener letras y espacios");
          setSaving(false);
          return;
        }
      }

      // Filtrar campos undefined antes del envío
      const cleanedUpdateData = Object.fromEntries(
        Object.entries(updateData).filter(([key, value]) => {
          // Filtrar valores vacíos pero mantener valores válidos como 0 o false
          if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
            console.log(`🚫 Removiendo campo ${key} (undefined/null/empty):`, value);
            return false;
          }
          console.log(`✅ Manteniendo campo ${key}:`, value, typeof value);
          return true;
        })
      );

      console.log('📤 Datos originales editedData:', editedData);
      console.log('📤 Datos con imagen updateData:', updateData);
      console.log('📤 Enviando datos de actualización (limpio):', cleanedUpdateData);
      console.log('📤 Número de campos a actualizar:', Object.keys(cleanedUpdateData).length);

      // Call appropriate API based on user type
      let updatedUser;
      if (user?.rol === 'cliente') {
        const userId = Number(user.id || user.idcliente);
        console.log('🔍 Usando ID de usuario para updateCliente:', userId, typeof userId);
        
        if (!userId || isNaN(userId)) {
          setShowError(true);
          setErrorMessage("Error: ID de cliente no disponible");
          setSaving(false);
          return;
        }
        
        updatedUser = await apiService.updateCliente(userId, cleanedUpdateData);
      } else if (user?.rol === 'admin') {
        const userId = Number(user.id || user.idadmin);
        console.log('🔍 Usando ID de usuario para updateAdmin:', userId, typeof userId);
        
        if (!userId || isNaN(userId)) {
          setShowError(true);
          setErrorMessage("Error: ID de admin no disponible");
          setSaving(false);
          return;
        }
        
        updatedUser = await apiService.updateAdmin(userId, cleanedUpdateData);
      }

      if (updatedUser) {
        setUserData(updatedUser as UserData);
      }
      setEditMode(false);
      setEditedData({});
      setImageFile(null);
      setImagePreview(null);
      setShowSuccess(true);
    } catch (error) {
      console.error("Error updating profile:", error);
      setErrorMessage("Error al actualizar el perfil. Por favor intenta de nuevo.");
      setShowError(true);
    } finally {
      setSaving(false);
    }
  };

  // Función para validar contraseña con todas las reglas
  const validatePasswordStrength = (password: string): string[] => {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push("La contraseña debe tener al menos 8 caracteres");
    }
    
    if (password.length > 64) {
      errors.push("La contraseña no puede exceder 64 caracteres");
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push("Debe contener al menos una letra minúscula");
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push("Debe contener al menos una letra mayúscula");
    }
    
    if (!/\d/.test(password)) {
      errors.push("Debe contener al menos un número");
    }
    
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push("Debe contener al menos un símbolo (!@#$%^&*(),.?\":{}|<>)");
    }
    
    return errors;
  };

  const handleChangePassword = async () => {
    // Validar que las contraseñas coincidan
    if (newPassword !== confirmPassword) {
      setErrorMessage("Las contraseñas no coinciden");
      setShowError(true);
      return;
    }

    // Validar fortaleza de la contraseña
    const passwordErrors = validatePasswordStrength(newPassword);
    if (passwordErrors.length > 0) {
      setErrorMessage(`Contraseña no válida: ${passwordErrors.join(', ')}`);
      setShowError(true);
      return;
    }

    try {
      // Call password change API
      if (user?.rol === 'cliente') {
        const userId = Number(user.id || user.idcliente);
        console.log('🔍 Cliente ID para cambio de contraseña:', userId, typeof userId);
        
        if (!userId || isNaN(userId)) {
          setShowError(true);
          setErrorMessage("Error: ID de cliente no disponible");
          setChangePasswordDialog(false);
          return;
        }
        
        await apiService.changeClientePassword(userId, newPassword);
      } else if (user?.rol === 'admin') {
        const userId = Number(user.id || user.idadmin);
        console.log('🔍 Admin ID para cambio de contraseña:', userId, typeof userId);
        
        if (!userId || isNaN(userId)) {
          setShowError(true);
          setErrorMessage("Error: ID de admin no disponible");
          setChangePasswordDialog(false);
          return;
        }
        
        await apiService.changeAdminPassword(userId, newPassword);
      }

      setChangePasswordDialog(false);
      setNewPassword("");
      setConfirmPassword("");
      setShowSuccess(true);
    } catch (error) {
      console.error("Error changing password:", error);
      setErrorMessage("Error al cambiar la contraseña. Por favor intenta de nuevo.");
      setShowError(true);
    }
  };

  const generatePDF = async () => {
    if (!userData) return;

    try {
      const pdf = new jsPDF();
      
      // Helper function to safely convert values to strings
      const safeString = (value: any): string => {
        if (value === null || value === undefined) {
          return 'N/A';
        }
        return String(value);
      };

      // Helper function to get user type safely
      const getUserType = (): string => {
        if (!user) return 'Usuario';
        
        switch (user.rol) {
          case 'cliente':
            return 'Cliente';
          case 'admin':
            return 'Administrador';
          case 'root':
            return 'Root';
          default:
            return 'Usuario';
        }
      };
      
      // Header
      pdf.setFontSize(20);
      pdf.setTextColor(59, 130, 246);
      pdf.text("VuelaVuela - Datos del Usuario", 20, 30);
      
      // User info
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      
      let yPosition = 50;
      const lineHeight = 10;
      
      const fields = [
        { label: "Tipo de Usuario:", value: getUserType() },
        { label: "Cédula:", value: safeString(userData.cedula) },
        { label: "Usuario:", value: safeString(userData.usuario) },
        { label: "Nombre:", value: safeString(userData.nombre) },
        { label: "Apellido:", value: safeString(userData.apellido) },
        { label: "Correo:", value: safeString(userData.correo) },
        { label: "Fecha de Nacimiento:", value: safeString(userData.fechaNacimiento) },
        { label: "Género:", value: safeString(userData.genero) },
        { label: "Dirección de Facturación:", value: safeString(userData.direccionFacturacion) },
        { label: "País:", value: safeString(userData.pais) },
      ];

      // Add optional fields only if they have values
      if (userData.estado && userData.estado.trim() !== '') {
        fields.push({ label: "Estado:", value: safeString(userData.estado) });
      }
      if (userData.ciudad && userData.ciudad.trim() !== '') {
        fields.push({ label: "Ciudad:", value: safeString(userData.ciudad) });
      }

      fields.forEach(field => {
        // Ensure we don't exceed page boundaries
        if (yPosition > 280) {
          pdf.addPage();
          yPosition = 20;
        }
        
        pdf.setFont("helvetica", "bold");
        pdf.text(field.label, 20, yPosition);
        pdf.setFont("helvetica", "normal");
        
        // Split long text if necessary
        const maxWidth = 110; // Maximum width for the value text
        const lines = pdf.splitTextToSize(field.value, maxWidth);
        pdf.text(lines, 80, yPosition);
        
        // Adjust position based on number of lines
        yPosition += lineHeight * (Array.isArray(lines) ? lines.length : 1);
      });

      // Footer
      yPosition += 20;
      if (yPosition > 280) {
        pdf.addPage();
        yPosition = 20;
      }
      
      pdf.setFontSize(10);
      pdf.setTextColor(128, 128, 128);
      const currentDate = new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      pdf.text(`Generado el: ${currentDate}`, 20, yPosition);

      // Save PDF with safe filename
      const safeUsername = safeString(userData.usuario).replace(/[^a-zA-Z0-9]/g, '_');
      pdf.save(`perfil-${safeUsername}.pdf`);
      
      // Show success message
      setShowSuccess(true);
    } catch (error) {
      console.error("Error generating PDF:", error);
      setErrorMessage("Error al generar el PDF. Por favor intenta de nuevo.");
      setShowError(true);
    }
  };

  if (loading) {
    return (
      <GradientBackground>
        <Container maxWidth="md" sx={{ 
          minHeight: "100vh", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center" 
        }}>
          <CircularProgress size={60} sx={{ color: "#3b82f6" }} />
        </Container>
      </GradientBackground>
    );
  }

  if (!userData) {
    return (
      <GradientBackground>
        <Container maxWidth="md" sx={{ minHeight: "100vh", display: "flex", alignItems: "center" }}>
          <Alert severity="error" sx={{ width: "100%" }}>
            No se pudieron cargar los datos del usuario.
          </Alert>
        </Container>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <FloatingElements currentPage="signup" />
      <Container maxWidth="md" sx={{ py: 4, minHeight: "100vh" }}>
        <Fade in timeout={800}>
          <StyledPaper elevation={24}>
            {/* Header */}
            <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
              <IconButton 
                onClick={() => router.back()} 
                sx={{ 
                  mr: 2, 
                  color: "#64748b",
                  "&:hover": { 
                    backgroundColor: "rgba(59, 130, 246, 0.1)",
                    color: "#3b82f6"
                  }
                }}
              >
                <Icon name="ArrowLeft" />
              </IconButton>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  flex: 1
                }}
              >
                Mi Perfil
              </Typography>
              <ActionButton
                variant="contained"
                onClick={generatePDF}
                startIcon={<Icon name="Download" />}
                sx={{ 
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  mr: 1
                }}
              >
                Descargar PDF
              </ActionButton>
              <ActionButton
                variant={editMode ? "outlined" : "contained"}
                onClick={handleEditToggle}
                startIcon={<Icon name={editMode ? "X" : "Edit"} />}
                sx={editMode ? {
                  borderColor: "#ef4444",
                  color: "#ef4444",
                  "&:hover": { borderColor: "#dc2626", backgroundColor: "rgba(239, 68, 68, 0.04)" }
                } : {
                  background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)"
                }}
              >
                {editMode ? "Cancelar" : "Editar"}
              </ActionButton>
            </Box>

            {/* Profile Image Section */}
            <ProfileSection>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: "#334155" }}>
                Foto de Perfil
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                <Avatar
                  src={imagePreview || (userData.imagen ? `data:image/jpeg;base64,${userData.imagen}` : undefined)}
                  sx={{ 
                    width: 100, 
                    height: 100,
                    border: "4px solid rgba(59, 130, 246, 0.2)",
                    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.15)"
                  }}
                >
                  <Icon name="User" style={{ fontSize: 40 }} />
                </Avatar>
                {editMode && (
                  <Box>
                    <input
                      accept="image/*"
                      type="file"
                      id="profile-image-upload"
                      style={{ display: "none" }}
                      onChange={handleImageChange}
                    />
                    <label htmlFor="profile-image-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        startIcon={<Icon name="Camera" />}
                        sx={{ 
                          borderRadius: "12px",
                          textTransform: "none"
                        }}
                      >
                        Cambiar Foto
                      </Button>
                    </label>
                  </Box>
                )}
              </Box>
            </ProfileSection>

            {/* Personal Information */}
            <ProfileSection>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: "#334155" }}>
                Información Personal
              </Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 3 }}>
                {/* Editable Fields */}
                <Box>
                  {editMode ? (
                    <EditableField
                      fullWidth
                      label="Nombre"
                      value={editedData.nombre || ""}
                      onChange={(e) => handleInputChange("nombre", e.target.value)}
                      error={!!validationErrors.nombre}
                      helperText={validationErrors.nombre || "Solo se permiten letras y espacios"}
                    />
                  ) : (
                    <ReadOnlyField
                      fullWidth
                      label="Nombre"
                      value={userData.nombre}
                      InputProps={{ readOnly: true }}
                    />
                  )}
                </Box>
                <Box>
                  {editMode ? (
                    <EditableField
                      fullWidth
                      label="Apellido"
                      value={editedData.apellido || ""}
                      onChange={(e) => handleInputChange("apellido", e.target.value)}
                      error={!!validationErrors.apellido}
                      helperText={validationErrors.apellido || "Solo se permiten letras y espacios"}
                    />
                  ) : (
                    <ReadOnlyField
                      fullWidth
                      label="Apellido"
                      value={userData.apellido}
                      InputProps={{ readOnly: true }}
                    />
                  )}
                </Box>

                {/* Read-only Fields */}
                <Box>
                  <ReadOnlyField
                    fullWidth
                    label="Cédula"
                    value={userData.cedula}
                    InputProps={{ readOnly: true }}
                  />
                </Box>
                <Box>
                  <ReadOnlyField
                    fullWidth
                    label="Usuario"
                    value={userData.usuario}
                    InputProps={{ readOnly: true }}
                  />
                </Box>
                <Box sx={{ gridColumn: "1 / -1" }}>
                  <ReadOnlyField
                    fullWidth
                    label="Correo Electrónico"
                    value={userData.correo}
                    InputProps={{ readOnly: true }}
                  />
                </Box>
                <Box>
                  <ReadOnlyField
                    fullWidth
                    label="Fecha de Nacimiento"
                    value={userData.fechaNacimiento}
                    InputProps={{ readOnly: true }}
                  />
                </Box>
                <Box>
                  <ReadOnlyField
                    fullWidth
                    label="Género"
                    value={userData.genero}
                    InputProps={{ readOnly: true }}
                  />
                </Box>
              </Box>
            </ProfileSection>

            {/* Address Information */}
            <ProfileSection>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: "#334155" }}>
                Información de Dirección
              </Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 3 }}>
                <Box sx={{ gridColumn: "1 / -1" }}>
                  {editMode ? (
                    <EditableField
                      fullWidth
                      label="Dirección de Facturación"
                      value={editedData.direccionFacturacion || ""}
                      onChange={(e) => handleInputChange("direccionFacturacion", e.target.value)}
                      multiline
                      rows={2}
                    />
                  ) : (
                    <ReadOnlyField
                      fullWidth
                      label="Dirección de Facturación"
                      value={
                        userData.direccionFacturacion || 
                        (userData as any).direccionfacturacion || 
                        "No especificada"
                      }
                      InputProps={{ readOnly: true }}
                      multiline
                      rows={2}
                    />
                  )}
                </Box>
                <Box>
                  <ReadOnlyField
                    fullWidth
                    label="País"
                    value={userData.pais}
                    InputProps={{ readOnly: true }}
                  />
                </Box>
                {userData.estado && (
                  <Box>
                    <ReadOnlyField
                      fullWidth
                      label="Estado"
                      value={userData.estado}
                      InputProps={{ readOnly: true }}
                    />
                  </Box>
                )}
                {userData.ciudad && (
                  <Box>
                    <ReadOnlyField
                      fullWidth
                      label="Ciudad"
                      value={userData.ciudad}
                      InputProps={{ readOnly: true }}
                    />
                  </Box>
                )}
              </Box>
            </ProfileSection>

            {/* Password Section */}
            <ProfileSection>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, color: "#334155" }}>
                  Seguridad
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => setChangePasswordDialog(true)}
                  startIcon={<Icon name="Key" />}
                  sx={{ 
                    borderRadius: "12px",
                    textTransform: "none"
                  }}
                >
                  Cambiar Contraseña
                </Button>
              </Box>
              <ReadOnlyField
                fullWidth
                label="Contraseña"
                type="password"
                value="••••••••••••"
                InputProps={{ readOnly: true }}
              />
            </ProfileSection>

            {/* Save Changes Button */}
            {editMode && (
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 4, gap: 2 }}>
                <ActionButton
                  variant="outlined"
                  onClick={handleEditToggle}
                  sx={{ 
                    borderColor: "#6b7280",
                    color: "#6b7280",
                    "&:hover": { 
                      borderColor: "#374151",
                      backgroundColor: "rgba(107, 114, 128, 0.04)"
                    }
                  }}
                >
                  Cancelar
                </ActionButton>
                <ActionButton
                  variant="contained"
                  onClick={handleSaveChanges}
                  disabled={saving}
                  startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <Icon name="Save" />}
                  sx={{ 
                    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)"
                  }}
                >
                  {saving ? "Guardando..." : "Guardar Cambios"}
                </ActionButton>
              </Box>
            )}
          </StyledPaper>
        </Fade>

        {/* Change Password Dialog */}
        <Dialog
          open={changePasswordDialog}
          onClose={() => {
            setChangePasswordDialog(false);
            setNewPassword("");
            setConfirmPassword("");
            setPasswordValidationErrors([]);
          }}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: "16px",
              padding: 2
            }
          }}
        >
          <DialogTitle sx={{ fontWeight: 600, color: "#334155" }}>
            Cambiar Contraseña
          </DialogTitle>
          <DialogContent>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 2 }}>
              <TextField
                fullWidth
                type={showPassword ? "text" : "password"}
                label="Nueva Contraseña"
                value={newPassword}
                onChange={(e) => {
                  const password = e.target.value;
                  setNewPassword(password);
                  // Actualizar validaciones en tiempo real
                  setPasswordValidationErrors(validatePasswordStrength(password));
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        <Icon name={showPassword ? "EyeOff" : "Eye"} />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "12px"
                  }
                }}
              />
              {/* Indicador de fortaleza de contraseña */}
              <PasswordStrengthIndicator password={newPassword} />
              
              {/* Mostrar errores de validación */}
              {passwordValidationErrors.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  {passwordValidationErrors.map((error, index) => (
                    <Typography
                      key={index}
                      variant="caption"
                      sx={{
                        display: 'block',
                        color: '#ef4444',
                        fontSize: '0.75rem',
                        mt: 0.25
                      }}
                    >
                      • {error}
                    </Typography>
                  ))}
                </Box>
              )}
              <TextField
                fullWidth
                type="password"
                label="Confirmar Nueva Contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={confirmPassword !== '' && newPassword !== confirmPassword}
                helperText={
                  confirmPassword !== '' && newPassword !== confirmPassword
                    ? "Las contraseñas no coinciden"
                    : ""
                }
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "12px"
                  }
                }}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ padding: 3, gap: 1 }}>
            <Button
              onClick={() => {
                setChangePasswordDialog(false);
                setNewPassword("");
                setConfirmPassword("");
                setPasswordValidationErrors([]);
              }}
              sx={{ 
                borderRadius: "12px",
                textTransform: "none"
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              onClick={handleChangePassword}
              disabled={
                !newPassword || 
                !confirmPassword || 
                passwordValidationErrors.length > 0 ||
                newPassword !== confirmPassword
              }
              sx={{ 
                borderRadius: "12px",
                textTransform: "none",
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)"
              }}
            >
              Cambiar Contraseña
            </Button>
          </DialogActions>
        </Dialog>

        {/* Success/Error Snackbars */}
        <Snackbar
          open={showSuccess}
          autoHideDuration={4000}
          onClose={() => setShowSuccess(false)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert 
            onClose={() => setShowSuccess(false)} 
            severity="success"
            sx={{ borderRadius: "12px" }}
          >
            Perfil actualizado exitosamente
          </Alert>
        </Snackbar>

        <Snackbar
          open={showError}
          autoHideDuration={4000}
          onClose={() => setShowError(false)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert 
            onClose={() => setShowError(false)} 
            severity="error"
            sx={{ borderRadius: "12px" }}
          >
            {errorMessage}
          </Alert>
        </Snackbar>
      </Container>
    </GradientBackground>
  );
}