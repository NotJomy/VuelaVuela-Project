"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../src/contexts/AuthContext";
import {
  TextField,
  Avatar,
  InputAdornment,
  IconButton,
  LinearProgress,
} from "@mui/material";
import { Icon } from "../../src/components";
import { TailwindStyles, MuiStyles, cn, getProfileTextFieldStyles, getPasswordProgressBarStyles } from "../../src/styles/tailwind-components";
import { apiService } from "../../src/services/api";
import jsPDF from "jspdf";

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
  const { user, loading: authLoading } = useAuth();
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
  
  // Usar ref en lugar de state para evitar re-renders
  const hasLoadedRef = useRef(false);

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

  // Función para cargar datos completos del usuario desde la API
  useEffect(() => {
    // Verificar si ya se cargó usando el ref
    if (!user || hasLoadedRef.current || authLoading) {
      return;
    }

    const loadUserData = async () => {
      console.log('🚀 Iniciando carga de datos...');
      setLoading(true);
      hasLoadedRef.current = true; // Marcar como cargado INMEDIATAMENTE
      
      try {
        let userId: number;
        let apiEndpoint: string;
        
        if (user.rol === 'cliente') {
          userId = Number(user.id || user.idcliente);
          apiEndpoint = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/clientes/${userId}`;
        } else if (user.rol === 'admin') {
          userId = Number(user.id || user.idadmin);
          apiEndpoint = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/admins/${userId}`;
        } else {
          setUserData(user as UserData);
          setLoading(false);
          return;
        }
        
        const response = await fetch(apiEndpoint, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('vuelavuela_token') || localStorage.getItem('token')}`,
            'Content-Type': 'application/json',
          }
        });

        if (response.ok) {
          const rawData = await response.json();
          
          console.log('✅ Datos recibidos, fecha raw:', rawData.fechanacimiento);
          
          // Procesar imagen si existe
          let imagenBase64 = rawData.imagen;
          if (rawData.imagen && Array.isArray(rawData.imagen?.data)) {
            const buffer = rawData.imagen.data;
            imagenBase64 = btoa(String.fromCharCode.apply(null, buffer));
          }
          
          // Crear objeto normalizado con todos los campos en camelCase
          const normalizedUserData: UserData = {
            idcliente: rawData.idcliente || rawData.idCliente,
            idadmin: rawData.idadmin || rawData.idAdmin,
            cedula: rawData.cedula,
            usuario: rawData.usuario,
            nombre: rawData.nombre,
            apellido: rawData.apellido,
            correo: rawData.correo,
            fechaNacimiento: rawData.fechanacimiento || rawData.fechaNacimiento,
            genero: rawData.genero,
            direccionFacturacion: rawData.direccionfacturacion || rawData.direccionFacturacion,
            pais: rawData.pais,
            estado: rawData.estado,
            ciudad: rawData.ciudad,
            imagen: imagenBase64,
            activo: rawData.activo
          };
          
          console.log('✅ Fecha normalizada:', normalizedUserData.fechaNacimiento);
          
          setUserData(normalizedUserData);
        } else {
          setUserData(user as UserData);
        }
      } catch (error) {
        console.error('Error cargando datos del usuario:', error);
        setUserData(user as UserData);
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [user, authLoading]); // Removí hasLoaded de las dependencias

  const handleEditToggle = () => {
    if (editMode) {
      setEditedData({});
      setImageFile(null);
      setImagePreview(null);
    } else {
      setEditedData({
        nombre: userData?.nombre || "",
        apellido: userData?.apellido || "",
        direccionFacturacion: userData?.direccionFacturacion || (userData as any)?.direccionfacturacion || "",
      });
    }
    setEditMode(!editMode);
  };

  const handleInputChange = (field: keyof UserData, value: string) => {
    setValidationErrors(prev => ({
      ...prev,
      [field]: ''
    }));
    
    if ((field === 'nombre' || field === 'apellido') && value) {
      const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/;
      if (!namePattern.test(value)) {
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
      const updateData: any = { ...editedData };
      
      if (imageFile) {
        const reader = new FileReader();
        const imageBase64String = await new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const result = reader.result as string;
            resolve(result);
          };
          reader.onerror = reject;
          reader.readAsDataURL(imageFile);
        });
        updateData.imagen = imageBase64String;
      } else if (editedData.imagen === null) {
        // Si se marcó para eliminar la imagen
        updateData.imagen = null;
      }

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

      const cleanedUpdateData = Object.fromEntries(
        Object.entries(updateData).filter(([key, value]) => {
          // Permitir null para imagen (eliminación), pero filtrar otros valores vacíos
          if (key === 'imagen' && value === null) {
            return true;
          }
          if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
            return false;
          }
          return true;
        })
      );

      let updatedUser;
      if (user?.rol === 'cliente') {
        const userId = Number(user.id || user.idcliente);
        
        if (!userId || isNaN(userId)) {
          setShowError(true);
          setErrorMessage("Error: ID de cliente no disponible");
          setSaving(false);
          return;
        }
        
        updatedUser = await apiService.updateCliente(userId, cleanedUpdateData);
      } else if (user?.rol === 'admin') {
        const userId = Number(user.id || user.idadmin);
        
        if (!userId || isNaN(userId)) {
          setShowError(true);
          setErrorMessage("Error: ID de admin no disponible");
          setSaving(false);
          return;
        }
        
        updatedUser = await apiService.updateAdmin(userId, cleanedUpdateData);
      }

      if (updatedUser) {
        // Normalizar campos que puedan venir en minúsculas desde la BD
        const normalizedUser = {
          ...updatedUser,
          nombre: updatedUser.nombre || "",
          apellido: updatedUser.apellido || "",
          cedula: updatedUser.cedula || "",
          usuario: updatedUser.usuario || "",
          correo: updatedUser.correo || "",
          fechaNacimiento: updatedUser.fechaNacimiento || (updatedUser as any).fechanacimiento || "",
          genero: updatedUser.genero || "",
          direccionFacturacion: updatedUser.direccionFacturacion || (updatedUser as any).direccionfacturacion || "",
          pais: updatedUser.pais || "",
          imagen: updateData.imagen === null ? null : (updatedUser.imagen || userData.imagen),
        };
        console.log('✅ Usuario actualizado y normalizado:', normalizedUser);
        setUserData(normalizedUser as UserData);
      }
      setEditMode(false);
      setEditedData({});
      setImageFile(null);
      setImagePreview(null);
      setShowSuccess(true);
      setErrorMessage("Perfil actualizado exitosamente");
    } catch (error) {
      console.error("Error updating profile:", error);
      setErrorMessage("Error al actualizar el perfil. Por favor intenta de nuevo.");
      setShowError(true);
    } finally {
      setSaving(false);
    }
  };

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
    if (newPassword !== confirmPassword) {
      setErrorMessage("Las contraseñas no coinciden");
      setShowError(true);
      return;
    }

    const passwordErrors = validatePasswordStrength(newPassword);
    if (passwordErrors.length > 0) {
      setErrorMessage(`Contraseña no válida: ${passwordErrors.join(', ')}`);
      setShowError(true);
      return;
    }

    try {
      if (user?.rol === 'cliente') {
        const userId = Number(user.id || user.idcliente);
        
        if (!userId || isNaN(userId)) {
          setShowError(true);
          setErrorMessage("Error: ID de cliente no disponible");
          setChangePasswordDialog(false);
          return;
        }
        
        await apiService.changeClientePassword(userId, newPassword);
      } else if (user?.rol === 'admin') {
        const userId = Number(user.id || user.idadmin);
        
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
      setErrorMessage("Contraseña cambiada exitosamente");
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
      
      const safeString = (value: any): string => {
        if (value === null || value === undefined) {
          return 'N/A';
        }
        return String(value);
      };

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
      
      pdf.setFontSize(20);
      pdf.setTextColor(59, 130, 246);
      pdf.text("VuelaVuela - Datos del Usuario", 20, 30);
      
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

      if (userData.estado && userData.estado.trim() !== '') {
        fields.push({ label: "Estado:", value: safeString(userData.estado) });
      }
      if (userData.ciudad && userData.ciudad.trim() !== '') {
        fields.push({ label: "Ciudad:", value: safeString(userData.ciudad) });
      }

      fields.forEach(field => {
        if (yPosition > 280) {
          pdf.addPage();
          yPosition = 20;
        }
        
        pdf.setFont("helvetica", "bold");
        pdf.text(field.label, 20, yPosition);
        pdf.setFont("helvetica", "normal");
        
        const maxWidth = 110;
        const lines = pdf.splitTextToSize(field.value, maxWidth);
        pdf.text(lines, 80, yPosition);
        
        yPosition += lineHeight * (Array.isArray(lines) ? lines.length : 1);
      });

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

      const safeUsername = safeString(userData.usuario).replace(/[^a-zA-Z0-9]/g, '_');
      pdf.save(`perfil-${safeUsername}.pdf`);
      
      setShowSuccess(true);
      setErrorMessage("PDF generado exitosamente");
    } catch (error) {
      console.error("Error generating PDF:", error);
      setErrorMessage("Error al generar el PDF. Por favor intenta de nuevo.");
      setShowError(true);
    }
  };

  const handleBack = () => {
    router.back();
  };

  if (authLoading || loading) {
    return (
      <div className={cn(TailwindStyles.loadingContainer, "bg-gradient-to-br from-blue-100 via-blue-200 to-blue-400")}>
        <div className="text-center">
          <div className={cn(TailwindStyles.loadingSpinner, "h-12 w-12 mx-auto")}></div>
          <p className="mt-4 text-white font-medium">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className={cn(TailwindStyles.loadingContainer, "bg-gradient-to-br from-blue-100 via-blue-200 to-blue-400")}>
        <div className="text-center">
          <div className="bg-red-500 text-white px-6 py-4 rounded-xl shadow-lg">
            <p className="font-semibold">No se pudieron cargar los datos del usuario</p>
          </div>
        </div>
      </div>
    );
  }

  const passwordStrength = validatePassword(newPassword);

  return (
    <div className={cn(
      "min-h-screen w-full relative overflow-auto",
      "bg-gradient-to-br from-blue-100 via-blue-300 to-blue-500",
      // Desktop: centered with padding
      "md:flex md:items-center md:justify-center md:p-4",
      // Mobile: full screen
      "flex items-start justify-center p-0"
    )}>
      {/* Main Content Container */}
      <div className={cn(
        TailwindStyles.mainContainer,
        // Mobile: full width and height, no margins
        "w-full min-h-screen md:min-h-0 md:w-auto m-0 md:m-auto",
        // Remove max-width constraint on mobile
        "max-w-none md:max-w-4xl"
      )}>
        <div className={cn(
          TailwindStyles.glassPaper, 
          TailwindStyles.fadeIn,
          // Mobile: full screen, no border radius, no margin
          "min-h-screen md:min-h-0 rounded-none md:rounded-3xl m-0 md:m-4",
          // Mobile: remove padding constraints
          "p-4 md:p-8"
        )}>
          {/* Header */}
          <div className="mb-6">
            {/* Desktop Header */}
            <div className="hidden md:flex items-center gap-4">
              <button
                onClick={handleBack}
                className="p-2 hover:bg-blue-100 rounded-full transition-colors duration-200"
              >
                <Icon name="ArrowBack" className="text-blue-600" />
              </button>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-blue-700 mb-1">
                  Mi Perfil
                </h1>
                <p className="text-gray-600 text-sm">
                  Gestiona tu información personal
                </p>
              </div>
              <button
                onClick={generatePDF}
                className={cn(
                  "px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl",
                  "font-medium transition-all duration-200 shadow-md hover:shadow-lg",
                  "flex items-center gap-2"
                )}
              >
                <Icon name="Download" className="text-lg" />
                Descargar PDF
              </button>
              <button
                onClick={handleEditToggle}
                className={cn(
                  "px-4 py-2 rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg",
                  "flex items-center gap-2",
                  editMode 
                    ? "bg-red-100 hover:bg-red-200 text-red-700 border-2 border-red-300"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                )}
              >
                <Icon name={editMode ? "X" : "Edit"} className="text-lg" />
                {editMode ? "Cancelar" : "Editar"}
              </button>
            </div>

            {/* Mobile Header */}
            <div className="md:hidden">
              {/* Mobile Top Row */}
              <div className="flex items-center gap-3 mb-4">
                <button
                  onClick={handleBack}
                  className="p-2 hover:bg-blue-100 rounded-full transition-colors duration-200 flex-shrink-0"
                >
                  <Icon name="ArrowBack" className="text-blue-600 text-xl" />
                </button>
                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl font-bold text-blue-700 truncate">
                    Mi Perfil
                  </h1>
                  <p className="text-gray-600 text-xs truncate">
                    Gestiona tu información personal
                  </p>
                </div>
              </div>

              {/* Mobile Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={generatePDF}
                  className={cn(
                    "px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg",
                    "text-sm font-medium transition-all duration-200 shadow-md",
                    "flex items-center justify-center gap-1.5"
                  )}
                >
                  <Icon name="Download" className="text-base" />
                  <span className="hidden xs:inline">PDF</span>
                </button>
                <button
                  onClick={handleEditToggle}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-md",
                    "flex items-center justify-center gap-1.5",
                    editMode 
                      ? "bg-red-100 hover:bg-red-200 text-red-700 border border-red-300"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  )}
                >
                  <Icon name={editMode ? "X" : "Edit"} className="text-base" />
                  <span className="hidden xs:inline">{editMode ? "Cancelar" : "Editar"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Profile Image Section */}
          <div className={TailwindStyles.formSection}>
            <h3 className="text-xl font-bold text-blue-600 text-center mb-4">
              <Icon name="Camera" className="mr-1 align-middle text-blue-600" />
              Foto de Perfil
            </h3>
            <div className="flex items-center justify-center gap-6">
              <Avatar
                src={imagePreview || (userData.imagen ? `data:image/jpeg;base64,${userData.imagen}` : undefined)}
                sx={MuiStyles.profileAvatar}
              >
                <Icon name="User" style={{ fontSize: '80px' }} />
              </Avatar>
              {editMode && (
                <div className="flex flex-col gap-3">
                  <input
                    accept="image/*"
                    type="file"
                    id="profile-image-upload"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                  <label htmlFor="profile-image-upload">
                    <div
                      className={cn(
                        "px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-xl",
                        "font-medium transition-all duration-200 border-2 border-blue-300",
                        "flex items-center gap-2 cursor-pointer"
                      )}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById('profile-image-upload')?.click();
                      }}
                    >
                      <Icon name="Camera" className="text-lg" />
                      Cambiar Foto
                    </div>
                  </label>
                  
                  {/* Botón para eliminar foto */}
                  {(userData.imagen || imagePreview) && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                        // Marcar para eliminar la imagen en la base de datos
                        setEditedData(prev => ({
                          ...prev,
                          imagen: null
                        }));
                      }}
                      className={cn(
                        "px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl",
                        "font-medium transition-all duration-200 border-2 border-red-300",
                        "flex items-center gap-2"
                      )}
                    >
                      <Icon name="Delete" className="text-lg" />
                      Eliminar Foto
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Personal Information */}
          <div className={TailwindStyles.formSection}>
            <h3 className="text-xl font-bold text-blue-600 text-center mb-4">
              <Icon name="Person" className="mr-1 align-middle text-blue-600" />
              Información Personal
            </h3>
            
            <div className={TailwindStyles.formGrid}>
              {/* Nombre */}
              <TextField
                fullWidth
                label="Nombre"
                value={editMode ? (editedData.nombre || "") : (userData.nombre || "")}
                onChange={(e) => handleInputChange("nombre", e.target.value)}
                error={!!validationErrors.nombre}
                helperText={validationErrors.nombre || (editMode ? "Solo se permiten letras y espacios" : "")}
                InputProps={{
                  readOnly: !editMode,
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Person" className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
                sx={getProfileTextFieldStyles(editMode)}
              />

              {/* Apellido */}
              <TextField
                fullWidth
                label="Apellido"
                value={editMode ? (editedData.apellido || "") : (userData.apellido || "")}
                onChange={(e) => handleInputChange("apellido", e.target.value)}
                error={!!validationErrors.apellido}
                helperText={validationErrors.apellido || (editMode ? "Solo se permiten letras y espacios" : "")}
                InputProps={{
                  readOnly: !editMode,
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Person" className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
                sx={getProfileTextFieldStyles(editMode)}
              />

              {/* Cédula */}
              <TextField
                fullWidth
                label="Cédula"
                value={userData.cedula || ""}
                InputProps={{
                  readOnly: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Badge" className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
                sx={getProfileTextFieldStyles(false)}
              />

              {/* Usuario */}
              <TextField
                fullWidth
                label="Usuario"
                value={userData.usuario || ""}
                InputProps={{
                  readOnly: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="AccountCircle" className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
                sx={getProfileTextFieldStyles(false)}
              />
            </div>

            {/* Correo - Full Width */}
            <div className="mt-4">
              <TextField
                fullWidth
                label="Correo Electrónico"
                value={userData.correo || ""}
                InputProps={{
                  readOnly: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Email" className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
                sx={getProfileTextFieldStyles(false)}
              />
            </div>

            <div className={cn(TailwindStyles.formGrid, "mt-4")}>
              {/* Fecha de Nacimiento */}
              <TextField
                fullWidth
                label="Fecha de Nacimiento"
                value={(() => {
                  // Intentar acceder al campo en ambos formatos (camelCase y lowercase)
                  const fechaValue = userData.fechaNacimiento || (userData as any).fechanacimiento;
                  
                  console.log('🗓️ Valor de fecha:', {
                    fechaNacimiento: userData.fechaNacimiento,
                    fechanacimiento: (userData as any).fechanacimiento,
                    fechaValue: fechaValue
                  });
                  
                  if (!fechaValue) return "No especificada";
                  
                  try {
                    // Intentar varios formatos de fecha
                    const fecha = new Date(fechaValue);
                    if (isNaN(fecha.getTime())) {
                      // Si la fecha no es válida, mostrar el valor original
                      return String(fechaValue);
                    }
                    // Formatear como DD/MM/YYYY
                    const formatted = fecha.toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    });
                    console.log('✅ Fecha formateada:', formatted);
                    return formatted;
                  } catch (error) {
                    console.error('❌ Error formateando fecha:', error);
                    return String(fechaValue);
                  }
                })()}
                InputProps={{
                  readOnly: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="CalendarToday" className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
                sx={getProfileTextFieldStyles(false)}
              />

              {/* Género */}
              <TextField
                fullWidth
                label="Género"
                value={userData.genero || ""}
                InputProps={{
                  readOnly: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Wc" className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
                sx={getProfileTextFieldStyles(false)}
              />
            </div>
          </div>

          {/* Address Information */}
          <div className={TailwindStyles.formSection}>
            <h3 className="text-xl font-bold text-blue-600 text-center mb-4">
              <Icon name="LocationOn" className="mr-1 align-middle text-blue-600" />
              Información de Dirección
            </h3>

            <div className={TailwindStyles.formGrid}>
              {/* Dirección de Facturación */}
              <TextField
                fullWidth
                label="Dirección de Facturación"
                value={editMode ? (editedData.direccionFacturacion || "") : (userData.direccionFacturacion || (userData as any).direccionfacturacion || "No especificada")}
                onChange={(e) => handleInputChange("direccionFacturacion", e.target.value)}
                InputProps={{
                  readOnly: !editMode,
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Home" className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
                sx={getProfileTextFieldStyles(editMode)}
              />

              {/* País */}
              <TextField
                fullWidth
                label="País"
                value={userData.pais || ""}
                InputProps={{
                  readOnly: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Public" className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
                sx={getProfileTextFieldStyles(false)}
              />

              {/* Estado */}
              {userData.estado && (
                <TextField
                  fullWidth
                  label="Estado"
                  value={userData.estado || ""}
                  InputProps={{
                    readOnly: true,
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="LocationCity" className="text-gray-500" />
                      </InputAdornment>
                    ),
                  }}
                  sx={getProfileTextFieldStyles(false)}
                />
              )}

              {/* Ciudad */}
              {userData.ciudad && (
                <TextField
                  fullWidth
                  label="Ciudad"
                  value={userData.ciudad || ""}
                  InputProps={{
                    readOnly: true,
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Place" className="text-gray-500" />
                      </InputAdornment>
                    ),
                  }}
                  sx={getProfileTextFieldStyles(false)}
                />
              )}
            </div>
          </div>

          {/* Security Section */}
          <div className={TailwindStyles.formSection}>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-3">
              <h3 className="text-xl font-bold text-blue-600 flex-1 min-w-0">
                <Icon name="Security" className="mr-1 align-middle text-blue-600" />
                Seguridad
              </h3>
              <button
                onClick={() => setChangePasswordDialog(true)}
                className={cn(
                  "w-full md:w-auto px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-xl",
                  "font-medium transition-all duration-200 border-2 border-blue-300",
                  "flex items-center justify-center gap-2 flex-shrink-0"
                )}
              >
                <Icon name="Key" className="text-lg" />
                Cambiar Contraseña
              </button>
            </div>
            <TextField
              fullWidth
              label="Contraseña"
              type="password"
              value="••••••••••••"
              InputProps={{
                readOnly: true,
                startAdornment: (
                  <InputAdornment position="start">
                    <Icon name="Lock" className="text-gray-500" />
                  </InputAdornment>
                ),
              }}
              sx={getProfileTextFieldStyles(false)}
            />
          </div>

          {/* Payment Methods Section - Solo para clientes */}
          {user?.rol === 'cliente' && (
            <div className={TailwindStyles.formSection}>
              <div className="mb-4">
                <h3 className="text-xl font-bold text-blue-600 text-center md:text-left mb-4 md:mb-0">
                  <Icon name="ShoppingCart" className="mr-1 align-middle text-blue-600" />
                  Métodos de Pago
                </h3>
                
                {/* Desktop buttons - inline */}
                <div className="hidden md:flex md:justify-end gap-3">
                  <button
                    onClick={() => router.push('/tarjetas')}
                    className={cn(
                      "px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700",
                      "hover:from-blue-700 hover:to-blue-800",
                      "text-white font-medium rounded-xl",
                      "shadow-lg hover:shadow-xl",
                      "transform hover:-translate-y-1 transition-all duration-200",
                      "flex items-center gap-2"
                    )}
                  >
                    <Icon name="Add" sx={{ fontSize: 20 }} />
                    Agregar Tarjetas
                  </button>
                  <button
                    onClick={() => router.push('/agregar-saldo')}
                    className={cn(
                      "px-4 py-2 bg-gradient-to-r from-green-600 to-green-700",
                      "hover:from-green-700 hover:to-green-800",
                      "text-white font-medium rounded-xl",
                      "shadow-lg hover:shadow-xl",
                      "transform hover:-translate-y-1 transition-all duration-200",
                      "flex items-center gap-2"
                    )}
                  >
                    <Icon name="Add" sx={{ fontSize: 20 }} />
                    Agregar Saldo
                  </button>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-4 text-center text-gray-500">
                <Icon name="ShoppingCart" className="text-4xl text-gray-300 mb-2" />
                <p>No tienes tarjetas guardadas</p>
                <p className="text-sm">Agrega una tarjeta para facilitar tus pagos</p>
              </div>
              
              {/* Mobile buttons - stacked below content */}
              <div className="md:hidden mt-4 grid grid-cols-1 gap-3">
                <button
                  onClick={() => router.push('/tarjetas')}
                  className={cn(
                    "w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700",
                    "hover:from-blue-700 hover:to-blue-800",
                    "text-white font-medium rounded-xl",
                    "shadow-lg hover:shadow-xl",
                    "transform hover:-translate-y-1 transition-all duration-200",
                    "flex items-center justify-center gap-2"
                  )}
                >
                  <Icon name="Add" sx={{ fontSize: 20 }} />
                  Agregar Tarjetas
                </button>
                <button
                  onClick={() => router.push('/agregar-saldo')}
                  className={cn(
                    "w-full px-4 py-3 bg-gradient-to-r from-green-600 to-green-700",
                    "hover:from-green-700 hover:to-green-800",
                    "text-white font-medium rounded-xl",
                    "shadow-lg hover:shadow-xl",
                    "transform hover:-translate-y-1 transition-all duration-200",
                    "flex items-center justify-center gap-2"
                  )}
                >
                  <Icon name="Add" sx={{ fontSize: 20 }} />
                  Agregar Saldo
                </button>
              </div>
            </div>
          )}

          {/* Save Changes Button */}
          {editMode && (
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleEditToggle}
                disabled={saving}
                className={cn(
                  "flex-1 px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700",
                  "font-semibold rounded-xl transition-all duration-200",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveChanges}
                disabled={saving}
                className={cn(
                  "flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700",
                  "hover:from-green-700 hover:to-green-800",
                  "disabled:from-gray-400 disabled:to-gray-500",
                  "text-white font-semibold rounded-xl",
                  "shadow-lg hover:shadow-xl",
                  "transform hover:-translate-y-1 transition-all duration-200",
                  "disabled:transform-none disabled:cursor-not-allowed",
                  "flex items-center justify-center gap-2"
                )}
              >
                {saving ? (
                  <>
                    <div className={cn(TailwindStyles.loadingSpinner, "h-5 w-5")}></div>
                    Guardando...
                  </>
                ) : (
                  <>
                    <Icon name="Save" sx={{ fontSize: 20 }} />
                    Guardar Cambios
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Change Password Dialog */}
      {changePasswordDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-in">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Cambiar Contraseña</h3>
              <p className="text-sm text-gray-600">Ingresa tu nueva contraseña</p>
            </div>

            <div className="space-y-4">
              <div>
                <TextField
                  fullWidth
                  type={showPassword ? "text" : "password"}
                  label="Nueva Contraseña"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          <Icon name={showPassword ? "VisibilityOff" : "Visibility"} />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={getProfileTextFieldStyles(true)}
                />
                {/* Indicador de fortaleza */}
                {newPassword && (
                  <div className="mt-2">
                    <LinearProgress
                      variant="determinate"
                      value={passwordStrength.score}
                      className="h-1.5 rounded-full bg-gray-200"
                      sx={getPasswordProgressBarStyles(passwordStrength.color)}
                    />
                    <p 
                      className="text-xs mt-1 font-medium"
                      style={{ color: passwordStrength.color }}
                    >
                      {passwordStrength.message}
                    </p>
                  </div>
                )}
              </div>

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
                sx={getProfileTextFieldStyles(true)}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button
                onClick={() => {
                  setChangePasswordDialog(false);
                  setNewPassword("");
                  setConfirmPassword("");
                }}
                className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-semibold transition-all duration-200 order-2 sm:order-1"
              >
                Cancelar
              </button>
              <button
                onClick={handleChangePassword}
                disabled={
                  !newPassword || 
                  !confirmPassword || 
                  validatePasswordStrength(newPassword).length > 0 ||
                  newPassword !== confirmPassword
                }
                className={cn(
                  "flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl",
                  "font-semibold transition-all duration-200 shadow-lg hover:shadow-xl",
                  "disabled:opacity-50 disabled:cursor-not-allowed order-1 sm:order-2"
                )}
              >
                Cambiar Contraseña
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center animate-slide-in-right">
          <Icon name="CheckCircle" className="mr-1" />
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
          <Icon name="Alert" className="mr-1" />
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
