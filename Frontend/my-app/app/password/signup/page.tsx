"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { object, string, type infer as zodInfer } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Country, State, City } from "country-state-city";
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
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { styled } from "@mui/material/styles";
import { Icon } from "../../../src/components";
import Avatar from "@mui/material/Avatar";
import { apiService, type RegistrationData } from "../../../src/services/api";
import { registerClientWithErrorHandling } from "../../../src/services/registration";
import { useAuth } from "../../../src/contexts/AuthContext";
import LinearProgress from "@mui/material/LinearProgress";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";

// Función para validar nombres (solo letras, espacios, acentos y ñ)
const nameRegex = /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s]+$/;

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

// Test de conectividad - solo para desarrollo
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  (window as any).testConnection = async () => {
    try {
      const response = await fetch('http://localhost:4000/api');
      console.log('✅ Backend conectado:', response.status);
      const data = await response.json();
      console.log('📋 Respuesta:', data);
    } catch (error) {
      console.error('❌ Backend no conectado:', error);
    }
  };
}

const today = new Date();
// Fecha máxima: hace exactamente 18 años (para asegurar mayoría de edad)
const maxDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate()).toISOString().split('T')[0];
// Fecha mínima: 1 de enero de 1925
const minDate = new Date(1925, 0, 1).toISOString().split('T')[0];

const formSchema = object({
  profileImage: string().optional(),
  firstName: string()
    .trim()
    .min(2, "Ingrese sus nombres")
    .regex(nameRegex, "Los nombres solo pueden contener letras, espacios y acentos"),
  lastName: string()
    .trim()
    .min(2, "Ingrese sus apellidos")
    .regex(nameRegex, "Los apellidos solo pueden contener letras, espacios y acentos"),
  cedula: string()
    .trim()
    .min(7, "La cédula debe tener al menos 7 dígitos")
    .max(10, "La cédula debe tener máximo 10 dígitos")
    .regex(/^\d+$/, "La cédula solo puede contener números"),
  birthDate: string().refine(
    (val: string) => {
      if (!val) return false;
      const date = new Date(val);
      return date <= new Date(maxDate) && date >= new Date(minDate);
    },
    {
      message: `Debe ser mayor de 18 años (nacido antes de ${new Date().getFullYear() - 18}) y posterior a 1925`
    }
  ),
  birthCountry: string().trim().min(2, "Seleccione su país de nacimiento"),
  birthState: string().trim().optional(), // Ahora opcional
  birthCity: string().trim().optional(), // Ahora opcional
  gender: string().trim().min(1, "Seleccione su género"),
  address: string().trim().min(2, "Ingrese su dirección de facturación"),
  email: string().trim().email("Ingrese un email válido"),
  username: string().trim().min(2, "Ingrese un nombre de usuario"),
  password: string()
    .trim()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(64, "La contraseña no puede exceder 64 caracteres")
    .refine(
      (password) => /[a-z]/.test(password),
      { message: "Debe contener al menos una letra minúscula" }
    )
    .refine(
      (password) => /[A-Z]/.test(password),
      { message: "Debe contener al menos una letra mayúscula" }
    )
    .refine(
      (password) => /\d/.test(password),
      { message: "Debe contener al menos un número" }
    )
    .refine(
      (password) => /[!@#$%^&*(),.?":{}|<>]/.test(password),
      { message: "Debe contener al menos un símbolo (!@#$%^&*(),.?\":{}|<>)" }
    ),
});

type FormSchema = zodInfer<typeof formSchema>;

// Styled components for better visual appeal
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

// Componente personalizado para DatePicker que filtra props problemáticas
const DatePickerTextField = React.forwardRef<HTMLDivElement, any>((props, ref) => {
  const { 
    sectionListRef, 
    areAllSectionsEmpty,
    enableAccessibleFieldDOMStructure,
    timezoneToRender,
    ...filteredProps 
  } = props;
  return <StyledTextField {...filteredProps} ref={ref} />;
});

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
  const router = useRouter();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [showAlert, setShowAlert] = useState(false);
  
  // Estados para resaltar campos con conflictos
  const [conflictFields, setConflictFields] = useState({
    cedula: false,
    email: false,
    username: false
  });
  
  // Estados para dropdowns dependientes
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);

  // Asegurar que estamos en el cliente para evitar problemas de hidratación
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Función para limpiar errores de conflicto cuando el usuario modifica un campo
  const clearConflictError = (field: keyof typeof conflictFields) => {
    if (conflictFields[field]) {
      setConflictFields(prev => ({ ...prev, [field]: false }));
    }
  };

  // Función para permitir solo números en el campo de cédula
  const handleCedulaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    // Solo permitir números y máximo 10 dígitos
    const numericValue = value.replace(/\D/g, '').slice(0, 10);
    form.setValue("cedula", numericValue);
    // Limpiar error de conflicto cuando el usuario modifica el campo
    clearConflictError('cedula');
  };

  // Función para permitir solo letras en nombres y apellidos
  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, field: 'firstName' | 'lastName') => {
    const value = event.target.value;
    // Solo permitir letras, espacios, acentos y ñ
    const validValue = value.replace(/[^a-zA-ZÀ-ÿ\u00f1\u00d1\s]/g, '');
    form.setValue(field, validValue);
  };

  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      profileImage: "",
      firstName: "",
      lastName: "",
      cedula: "",
      birthDate: "",
      birthCountry: "",
      birthState: "",
      birthCity: "",
      gender: "",
      address: "",
      email: "",
      username: "",
      password: "",
    },
    mode: "onChange",
    reValidateMode: "onBlur"
  });

  // Cargar países al inicializar el componente
  useEffect(() => {
    if (isClient) {
      const allCountries = Country.getAllCountries();
      setCountries(allCountries);
    }
  }, [isClient]);

  // Actualizar estados cuando cambia el país
  useEffect(() => {
    if (selectedCountry) {
      const countryStates = State.getStatesOfCountry(selectedCountry.isoCode);
      setStates(countryStates);
      setCities([]); // Limpiar ciudades cuando cambia el país
      setSelectedState(null);
      
      // Si no hay estados disponibles, marcar como completado
      if (countryStates.length === 0) {
        form.setValue("birthState", "");
        form.setValue("birthCity", "");
      } else {
        form.setValue("birthState", "");
        form.setValue("birthCity", "");
      }
    } else {
      setStates([]);
      setCities([]);
      setSelectedState(null);
      form.setValue("birthState", "");
      form.setValue("birthCity", "");
    }
  }, [selectedCountry, form]);

  // Actualizar ciudades cuando cambia el estado
  useEffect(() => {
    if (selectedState && selectedCountry) {
      const stateCities = City.getCitiesOfState(selectedCountry.isoCode, selectedState.isoCode);
      setCities(stateCities);
      
      // Si no hay ciudades disponibles, marcar como completado
      if (stateCities.length === 0) {
        form.setValue("birthCity", "");
      } else {
        form.setValue("birthCity", "");
      }
    } else if (selectedCountry && states.length === 0) {
      // Si el país no tiene estados, también verificar ciudades del país directamente
      const countryCities = City.getCitiesOfCountry(selectedCountry.isoCode);
      setCities(countryCities || []);
      
      if ((countryCities ?? []).length === 0) {
        form.setValue("birthCity", "");
      } else {
        form.setValue("birthCity", "");
      }
    } else {
      setCities([]);
      form.setValue("birthCity", "");
    }
  }, [selectedState, selectedCountry, states, form]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setErrorMessage("La imagen debe ser menor a 5MB");
        setShowAlert(true);
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        setErrorMessage("Por favor seleccione un archivo de imagen válido");
        setShowAlert(true);
        return;
      }

      // Store the file for upload
      setProfileImageFile(file);

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setProfileImage(result);
        form.setValue("profileImage", result);
      };
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(values: FormSchema) {
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    
    try {
      console.log("🔄 Iniciando registro con valores:", values);
      
      // Prepare registration data
      const registrationData: RegistrationData = {
        cedula: parseInt(values.cedula, 10),
        username: values.username,
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        birthDate: values.birthDate,
        gender: values.gender,
        birthCountry: values.birthCountry,
        birthState: values.birthState || "", // Enviar string vacío si no hay estado
        birthCity: values.birthCity || "", // Enviar string vacío si no hay ciudad
        address: values.address,
        profileImage: values.profileImage
      };

      console.log("📤 Datos preparados para envío:", registrationData);
      console.log("🖼️ Archivo de imagen:", profileImageFile);

      // Usar el nuevo servicio de registro con manejo mejorado de errores
      const result = await registerClientWithErrorHandling(
        registrationData, 
        profileImageFile || undefined
      );

      console.log("✅ Respuesta del servidor:", result);

      // Si llegamos aquí, el registro fue exitoso
      setSuccessMessage("¡Registro completado exitosamente! Iniciando sesión...");
      setShowAlert(true);
      
      try {
        // Intentar hacer login automático con las credenciales recién creadas
        console.log("🔄 Iniciando sesión automática...");
        
        const loginData = {
          usuario: values.username,
          contrasena: values.password,
        };

        const loginResponse = await apiService.login(loginData);
        
        if (loginResponse.success && loginResponse.cliente) {
          console.log("✅ Login automático exitoso:", loginResponse);
          
          // Iniciar sesión con los datos del cliente
          await login(loginResponse.cliente);
          
          // Reset form
          form.reset();
          setProfileImage(null);
          setProfileImageFile(null);
          
          // Redireccionar al home después del login
          setTimeout(() => {
            router.push("/");
          }, 1500);
        } else {
          // Si falla el login automático, redireccionar al login manual
          console.warn("⚠️ Login automático falló, redirigiendo al login");
          setTimeout(() => {
            router.push("/password/login");
          }, 3000);
        }
      } catch (loginError) {
        console.error("❌ Error en login automático:", loginError);
        // Si falla el login automático, redireccionar al login manual
        setTimeout(() => {
          router.push("/password/login");
        }, 3000);
      }
      
    } catch (error) {
      console.error('❌ Error de registro:', error);
      
      const errorMsg = error instanceof Error 
        ? error.message 
        : "Ocurrió un error durante el registro. Por favor, inténtelo de nuevo.";
      
      console.log('🔍 Analizando mensaje de error completo:', errorMsg);
      console.log('🔍 Tipo de error:', typeof error);
      console.log('🔍 Error objeto completo:', error);
      console.log('🔍 Error string representation:', String(error));
      console.log('🔍 Error message property:', (error as any).message);
      console.log('🔍 Error stack:', (error as any).stack);
      
      // Verificar si el error tiene la propiedad apiResponse (implementación futura)
      const apiResponse = (error as any).apiResponse;
      console.log('🔍 Respuesta API estructurada:', apiResponse);
      console.log('🔍 Detalles disponibles en apiResponse:', apiResponse?.details);
      console.log('🔍 Es array apiResponse.details?', Array.isArray(apiResponse?.details));
      
      // Resetear conflictos
      setConflictFields({ cedula: false, email: false, username: false });
      
      let newConflicts = { cedula: false, email: false, username: false };
      let errorsFound = false;
      
      // MÉTODO 1: Verificar si tenemos respuesta estructurada del API
      if (apiResponse && apiResponse.details && Array.isArray(apiResponse.details)) {
        console.log('📋 Procesando errores desde respuesta API estructurada...');
        
        apiResponse.details.forEach((errorItem: any) => {
          if (errorItem.field) {
            errorsFound = true;
            console.log(`❌ Campo conflictivo: ${errorItem.field} - ${errorItem.message}`);
            
            switch (errorItem.field.toLowerCase()) {
              case 'email':
              case 'correo':
                newConflicts.email = true;
                break;
              case 'username':
              case 'usuario':
                newConflicts.username = true;
                break;
              case 'cedula':
                newConflicts.cedula = true;
                break;
            }
          }
        });
      }
      
      // MÉTODO 2: Si no tenemos respuesta estructurada, intentar parsear desde el mensaje
      if (!errorsFound) {
        try {
          // Intentar parsear si el mensaje contiene un array JSON
          if (errorMsg.includes('[') && errorMsg.includes(']')) {
            const jsonStart = errorMsg.indexOf('[');
            const jsonEnd = errorMsg.lastIndexOf(']') + 1;
            const jsonStr = errorMsg.substring(jsonStart, jsonEnd);
            console.log('🔍 JSON extraído del mensaje:', jsonStr);
            
            const errorArray = JSON.parse(jsonStr);
            console.log('🔍 Array de errores parseado:', errorArray);
            
            // Revisar cada error en el array
            errorArray.forEach((errorItem: any) => {
              if (errorItem.field) {
                errorsFound = true;
                console.log(`❌ Campo conflictivo: ${errorItem.field} - ${errorItem.message}`);
                
                switch (errorItem.field.toLowerCase()) {
                  case 'cedula':
                  case 'cédula':
                    newConflicts.cedula = true;
                    console.log('🔴 Conflicto detectado en cédula');
                    break;
                  case 'email':
                  case 'correo':
                    newConflicts.email = true;
                    console.log('🔴 Conflicto detectado en email');
                    break;
                  case 'username':
                  case 'usuario':
                    newConflicts.username = true;
                    console.log('🔴 Conflicto detectado en username');
                    break;
                }
              }
            });
          } else {
            // Fallback: búsqueda por palabras clave en el mensaje
            const lowerError = errorMsg.toLowerCase();
            newConflicts = {
              cedula: lowerError.includes('cedula') || lowerError.includes('cédula'),
              email: lowerError.includes('correo') || lowerError.includes('email'),
              username: lowerError.includes('usuario') || lowerError.includes('username')
            };
            console.log('🔍 Usando detección por palabras clave:', newConflicts);
          }
        } catch (parseError) {
          console.log('⚠️ Error parseando JSON, usando detección por palabras clave');
          // Fallback: búsqueda por palabras clave
          const lowerError = errorMsg.toLowerCase();
          newConflicts = {
            cedula: lowerError.includes('cedula') || lowerError.includes('cédula'),
            email: lowerError.includes('correo') || lowerError.includes('email'),
            username: lowerError.includes('usuario') || lowerError.includes('username')
          };
        }
      }
      
      // MÉTODO 3: Detección mejorada por palabras clave en mensajes de error comunes
      if (!errorsFound) {
        const lowerError = errorMsg.toLowerCase();
        console.log('🔍 Usando detección mejorada por palabras clave...');
        
        // Patrones comunes de errores de duplicación
        const patterns = {
          email: [
            'correo', 'email', 'e-mail', 'correo electrónico',
            'already registered', 'ya registrado', 'already exists',
            'ya existe', 'duplicate email', 'duplicado'
          ],
          username: [
            'usuario', 'username', 'user name', 'nombre de usuario',
            'already registered', 'ya registrado', 'already exists',
            'ya existe', 'duplicate user', 'duplicado'
          ],
          cedula: [
            'cedula', 'cédula', 'document', 'documento', 'identification',
            'identificación', 'already registered', 'ya registrado',
            'already exists', 'ya existe', 'duplicate', 'duplicado'
          ]
        };
        
        // Verificar cada patrón
        Object.entries(patterns).forEach(([field, words]) => {
          const hasMatch = words.some(word => lowerError.includes(word.toLowerCase()));
          if (hasMatch) {
            // Verificación adicional: si el mensaje contiene palabras específicas del campo
            let specificMatch = false;
            switch (field) {
              case 'email':
                specificMatch = lowerError.includes('correo') || lowerError.includes('email');
                break;
              case 'username':
                specificMatch = lowerError.includes('usuario') || lowerError.includes('username');
                break;
              case 'cedula':
                specificMatch = lowerError.includes('cedula') || lowerError.includes('cédula');
                break;
            }
            
            if (specificMatch) {
              newConflicts[field as keyof typeof newConflicts] = true;
              errorsFound = true;
              console.log(`🔴 Conflicto detectado en ${field} por patrón de palabras`);
            }
          }
        });
        
        // Si aún no se encuentran errores, usar detección general
        if (!errorsFound) {
          newConflicts = {
            cedula: lowerError.includes('cedula') || lowerError.includes('cédula'),
            email: lowerError.includes('correo') || lowerError.includes('email'),
            username: lowerError.includes('usuario') || lowerError.includes('username')
          };
          console.log('🔍 Usando detección por palabras clave básica:', newConflicts);
        }
      }
      
      if (Object.values(newConflicts).some(Boolean)) {
        console.log('🔴 Conflictos finales detectados:', newConflicts);
        setConflictFields(newConflicts);
      }
      
      setErrorMessage(errorMsg);
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  }

  const isFormFilled = (() => {
    const requiredFields = [
      form.watch("firstName"),
      form.watch("lastName"),
      form.watch("cedula"),
      form.watch("birthDate"),
      form.watch("birthCountry"),
      form.watch("gender"), 
      form.watch("address"),
      form.watch("email"),
      form.watch("username"),
      form.watch("password")
    ];

    // Verificar campos requeridos básicos
    const basicFieldsFilled = requiredFields.every((v) => v?.trim && v.trim().length > 0);
    
    // Si el país tiene estados disponibles, entonces el estado es requerido
    const stateRequired = states.length > 0;
    const stateField = form.watch("birthState");
    const stateFilled = !stateRequired || (stateField?.trim && stateField.trim().length > 0);
    
    // Si el estado tiene ciudades disponibles, entonces la ciudad es requerida
    const cityRequired = cities.length > 0;
    const cityField = form.watch("birthCity");
    const cityFilled = !cityRequired || (cityField?.trim && cityField.trim().length > 0);
    
    return basicFieldsFilled && stateFilled && cityFilled;
  })();

  return (
    <Box
      className="mobile-scroll-container"
      sx={{
        minHeight: "100vh",
        width: "100vw",
        backgroundImage: "url('/imagen_registro.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "10px",
        // Cambios para mejorar el scrolling móvil
        position: "relative", // Cambio de fixed a relative
        overflowY: "auto", // Asegurar scroll vertical
        overflowX: "hidden", // Evitar scroll horizontal
        // Estilos específicos para móvil
        '@media (max-width: 768px)': {
          padding: "5px",
          alignItems: "flex-start", // Alinear arriba en móvil
          paddingTop: "20px",
        },
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            linear-gradient(135deg, rgba(14, 165, 233, 0.3) 0%, rgba(2, 132, 199, 0.3) 25%, rgba(3, 105, 161, 0.3) 75%, rgba(7, 89, 133, 0.3) 100%),
            radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(120, 119, 198, 0.1) 0%, transparent 50%)
          `,
          pointerEvents: "none",
        },
      }}
    >
      {/* Main Content Container */}
      <Container
        maxWidth="lg"
        sx={{
          zIndex: 1,
          position: "relative",
          width: "90%",
          maxWidth: "1200px",
          // Mejoras para móvil
          '@media (max-width: 768px)': {
            width: "95%",
            padding: "0 10px",
          },
          '@media (max-width: 480px)': {
            width: "98%",
            padding: 0,
          },
        }}
      >
        <Fade in timeout={1500}>
          <Paper
            elevation={24}
            sx={{
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: "24px",
              padding: { xs: "20px 15px", sm: "25px 30px", md: "30px 40px" },
              border: "1px solid rgba(255, 255, 255, 0.2)",
              boxShadow: `
                0 32px 64px rgba(0, 0, 0, 0.2),
                0 16px 32px rgba(0, 0, 0, 0.15),
                inset 0 1px 0 rgba(255, 255, 255, 0.3)
              `,
              // Mejoras para responsive
              width: "100%",
              maxWidth: "100%",
              minHeight: "auto",
              height: "fit-content",
              overflow: "visible",
              '@media (max-width: 768px)': {
                padding: "15px 12px",
                borderRadius: "16px",
                margin: "5px 0",
              },
              '@media (max-width: 480px)': {
                padding: "12px 8px",
                borderRadius: "12px",
                margin: "2px 0",
              },
            }}
          >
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
              {/* Logo with Icon and Text */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <Box
                  component="img"
                  src="/vvicon.png"
                  alt="VuelaVuela Icon"
                  sx={{
                    width: 50,
                    height: 50,
                    objectFit: "contain",
                    // Ocultar en dispositivos móviles
                    display: { xs: "none", sm: "block" },
                  }}
                />
                <Typography
                  variant="h4"
                  sx={{
                    color: "#1e293b",
                    fontWeight: 800,
                    fontSize: { xs: "1.8rem", sm: "2.2rem" },
                    letterSpacing: "0.02em",
                    textShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                  }}
                >
                  VUELAVUELA
                </Typography>
              </Box>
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
            <Grid 
              container 
              spacing={{ xs: 2, sm: 3 }}
              sx={{
                width: "100%",
                margin: 0,
                minHeight: "auto",
                height: "fit-content",
                alignItems: "stretch",
                justifyContent: "center",
                '@media (max-width: 768px)': {
                  flexDirection: "column",
                  spacing: 1,
                },
              }}
            >
              {/* Left Column: Profile Image and Location Info */}
              <Grid 
                size={{ xs: 12, sm: 6 }}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  minHeight: "auto",
                  height: "fit-content",
                  padding: { xs: "0 5px", sm: "0 10px" },
                }}
              >
                {/* Profile Image Upload */}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    mb: 4,
                    gap: 2,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      color: "#374151",
                      fontWeight: "600",
                      mb: 1,
                    }}
                  >
                    Foto de Perfil
                  </Typography>
                  <Box
                    sx={{
                      position: "relative",
                      display: "inline-block",
                    }}
                  >
                    <Avatar
                      src={profileImage || undefined}
                      sx={{
                        width: 120,
                        height: 120,
                        border: "4px solid #e5e7eb",
                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          boxShadow: "0 6px 20px rgba(5, 142, 208, 0.25)",
                          borderColor: "#058ED0",
                        },
                      }}
                    >
                      <Icon name="PhotoCamera" sx={{ fontSize: 40, color: "#9ca3af" }} />
                    </Avatar>
                    <input
                      accept="image/*"
                      style={{ display: "none" }}
                      id="profile-image-upload"
                      type="file"
                      onChange={handleImageUpload}
                    />
                    <label htmlFor="profile-image-upload">
                      <IconButton
                        component="span"
                        sx={{
                          position: "absolute",
                          bottom: -5,
                          right: -5,
                          backgroundColor: "#058ED0",
                          color: "white",
                          width: 40,
                          height: 40,
                          boxShadow: "0 2px 8px rgba(5, 142, 208, 0.4)",
                          "&:hover": {
                            backgroundColor: "#0369a1",
                            transform: "scale(1.1)",
                          },
                        }}
                      >
                        <Icon name="PhotoCamera" sx={{ fontSize: 20 }} />
                      </IconButton>
                    </label>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#64748b",
                      textAlign: "center",
                      fontSize: "0.9rem",
                    }}
                  >
                    Haz clic en el ícono para subir una foto (máx. 5MB)
                  </Typography>
                </Box>

                {/* Sección 1: Información de Nacimiento */}
                <Box sx={{ mb: 4 }}>
                  <Typography variant="h6" align="center" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold"}}>
                    Información de Nacimiento
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12 }}>
                      <Autocomplete
                        options={countries}
                        autoHighlight
                        getOptionLabel={(option) => option.name}
                        value={selectedCountry}
                        onChange={(_, newValue) => {
                          setSelectedCountry(newValue);
                          form.setValue("birthCountry", newValue?.name || "");
                        }}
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
                                  <Icon name="Public" sx={{ color: "#64748b" }} />
                                </InputAdornment>
                              ),
                            }}
                          />
                        )}
                      />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <Autocomplete
                        options={states}
                        autoHighlight
                        getOptionLabel={(option) => option.name}
                        value={selectedState}
                        onChange={(_, newValue) => {
                          setSelectedState(newValue);
                          form.setValue("birthState", newValue?.name || "");
                        }}
                        disabled={!selectedCountry}
                        renderInput={(params) => (
                          <StyledTextField
                            {...params}
                            label={`Estado/Provincia${states.length === 0 && selectedCountry ? ' (No disponible)' : ''}`}
                            placeholder={
                              !selectedCountry 
                                ? "Selecciona el país primero" 
                                : states.length === 0 
                                  ? "Este país no tiene estados/provincias" 
                                  : "Escribe para buscar..."
                            }
                            variant="outlined"
                            error={!!form.formState.errors.birthState}
                            helperText={
                              form.formState.errors.birthState?.message || 
                              (states.length === 0 && selectedCountry ? "Este país no requiere estado/provincia" : "")
                            }
                            InputProps={{
                              ...params.InputProps,
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Icon name="LocationOn" sx={{ color: "#64748b" }} />
                                </InputAdornment>
                              ),
                            }}
                          />
                        )}
                      />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <Autocomplete
                        options={cities}
                        autoHighlight
                        getOptionLabel={(option) => option.name}
                        value={cities.find(city => city.name === form.watch("birthCity")) || null}
                        onChange={(_, newValue) => {
                          form.setValue("birthCity", newValue?.name || "");
                        }}
                        disabled={!selectedState && states.length > 0}
                        renderInput={(params) => (
                          <StyledTextField
                            {...params}
                            label={`Ciudad${cities.length === 0 && (selectedState || states.length === 0) && selectedCountry ? ' (No disponible)' : ''}`}
                            placeholder={
                              !selectedCountry 
                                ? "Selecciona el país primero"
                                : states.length === 0 
                                  ? "Este país no tiene ciudades específicas"
                                  : !selectedState 
                                    ? "Selecciona el estado primero" 
                                    : cities.length === 0 
                                      ? "Este estado no tiene ciudades específicas"
                                      : "Escribe para buscar..."
                            }
                            variant="outlined"
                            error={!!form.formState.errors.birthCity}
                            helperText={
                              form.formState.errors.birthCity?.message || 
                              (cities.length === 0 && (selectedState || states.length === 0) && selectedCountry ? "Esta ubicación no requiere ciudad específica" : "")
                            }
                            InputProps={{
                              ...params.InputProps,
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Icon name="LocationCity" sx={{ color: "#64748b" }} />
                                </InputAdornment>
                              ),
                            }}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </Box>

                {/* Sección 2: Dirección de Facturación */}
                <Box sx={{ mb: 4 }}>
                  <Typography variant="h6" align="center" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
                    Dirección de Facturación
                  </Typography>
                  <StyledTextField
                    fullWidth
                    label="Dirección de Facturación"
                    variant="outlined"
                    {...form.register("address")}
                    error={!!form.formState.errors.address}
                    helperText={form.formState.errors.address?.message}
                    placeholder="Calle, número, sector, referencias..."
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="Home" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>
              </Grid>

              {/* Right Column: Personal Data and Access Data */}
              <Grid 
                size={{ xs: 12, sm: 6 }}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  minHeight: "auto",
                  height: "fit-content",
                  padding: { xs: "0 5px", sm: "0 10px" },
                }}
              >
                {/* Registration Form */}
                <Box
                  component="form"
                  onSubmit={form.handleSubmit(onSubmit)}
                  sx={{
                    width: "100%",
                    minHeight: "auto",
                    height: "fit-content",
                    display: "flex",
                    flexDirection: "column",
                    gap: { xs: 1.5, sm: 2 },
                    overflow: "visible",
                    padding: 0,
                  }}
                >
                  {/* Sección 3: Datos Personales */}
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" align="center" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
                      Datos Personales
                    </Typography>
                    <Grid container spacing={3}>
                      <Grid size={{ xs: 12 }}>
                        <StyledTextField
                          fullWidth
                          label="Cédula"
                          variant="outlined"
                          value={form.watch("cedula") || ""}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            handleCedulaChange(e);
                            if (conflictFields.cedula) {
                              setConflictFields(prev => ({ ...prev, cedula: false }));
                            }
                          }}
                          error={!!form.formState.errors.cedula || conflictFields.cedula}
                          helperText={
                            conflictFields.cedula 
                              ? "⚠️ Esta cédula ya está registrada en el sistema" 
                              : form.formState.errors.cedula?.message
                          }
                          placeholder="Solo números"
                          sx={{
                            ...(conflictFields.cedula && {
                              '& .MuiOutlinedInput-root': {
                                '& fieldset': {
                                  borderColor: '#dc2626 !important',
                                  borderWidth: '2px !important',
                                  animation: 'shake 0.5s ease-in-out',
                                },
                                '&:hover fieldset': {
                                  borderColor: '#dc2626 !important',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#dc2626 !important',
                                },
                                backgroundColor: '#fef2f2',
                              },
                              '& .MuiFormHelperText-root': {
                                color: '#dc2626 !important',
                                fontWeight: 'bold',
                              },
                            }),
                          }}
                          inputProps={{
                            inputMode: 'numeric',
                            pattern: '[0-9]*'
                          }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon name="Badge" sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <StyledTextField 
                          fullWidth
                          label="Nombres"
                          variant="outlined"
                          value={form.watch("firstName") || ""}
                          onChange={(e) => handleNameChange(e, "firstName")}
                          error={!!form.formState.errors.firstName}
                          helperText={form.formState.errors.firstName?.message}
                          placeholder="Solo letras y espacios"
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon name="Person" sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <StyledTextField
                          fullWidth
                          label="Apellidos"
                          variant="outlined"
                          value={form.watch("lastName") || ""}
                          onChange={(e) => handleNameChange(e, "lastName")}
                          error={!!form.formState.errors.lastName}
                          helperText={form.formState.errors.lastName?.message}
                          placeholder="Solo letras y espacios"
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon name="Person" sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                          <DatePicker
                            label="Fecha de Nacimiento"
                            value={form.watch("birthDate") ? dayjs(form.watch("birthDate")) : null}
                            onChange={(newValue: dayjs.Dayjs | null) => {
                              if (newValue) {
                                form.setValue("birthDate", newValue.format("YYYY-MM-DD"));
                              } else {
                                form.setValue("birthDate", "");
                              }
                            }}
                            maxDate={dayjs(maxDate)}
                            minDate={dayjs(minDate)}
                            enableAccessibleFieldDOMStructure={false}
                            slots={{
                              textField: DatePickerTextField
                            }}
                              slotProps={{
                                textField: {
                                  fullWidth: true,
                                  variant: "outlined" as const,
                                  error: !!form.formState.errors.birthDate,
                                  helperText: form.formState.errors.birthDate?.message || "Seleccione una fecha usando el calendario (debe ser mayor de 18 años)",
                                  placeholder: "Seleccione fecha de nacimiento",
                                  InputProps: {
                                    readOnly: true,
                                    startAdornment: (
                                      <InputAdornment position="start">
                                        <Icon name="CalendarToday" sx={{ color: "#64748b" }} />
                                      </InputAdornment>
                                    ),
                                  },
                                },
                              }}
                          />
                        </LocalizationProvider>
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <StyledTextField
                          fullWidth
                          label="Género"
                          select
                          variant="outlined"
                          value={form.watch("gender") || ""}
                          onChange={(e) => form.setValue("gender", e.target.value)}
                          error={!!form.formState.errors.gender}
                          helperText={form.formState.errors.gender?.message}
                          SelectProps={{
                            displayEmpty: true,
                            renderValue: (selected) => {
                              if (!selected) {
                                return <span style={{ color: "#9ca3af" }}>Seleccione su género</span>;
                              }
                              return selected as string;
                            },
                          }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon name="Wc" sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          }}
                        >
                          <MenuItem value="Masculino">Masculino</MenuItem>
                          <MenuItem value="Femenino">Femenino</MenuItem>
                          <MenuItem value="Otro">Otro</MenuItem>
                        </StyledTextField>
                      </Grid>

                      <Grid size={{ xs: 12 }}>
                        <StyledTextField
                          fullWidth
                          label="Correo Electrónico"
                          type="email"
                          variant="outlined"
                          {...form.register("email")}
                          onChange={(e) => {
                            // Llamar al onChange original de react-hook-form
                            form.register("email").onChange(e);
                            // Limpiar error de email cuando el usuario escriba
                            if (conflictFields.email) {
                              setConflictFields(prev => ({ ...prev, email: false }));
                            }
                          }}
                          error={!!form.formState.errors.email || conflictFields.email}
                          helperText={
                            conflictFields.email 
                              ? "⚠️ Este correo electrónico ya está registrado en el sistema" 
                              : form.formState.errors.email?.message
                          }
                          placeholder="Ingrese su correo electrónico"
                          sx={{
                            ...(conflictFields.email && {
                              '& .MuiOutlinedInput-root': {
                                '& fieldset': {
                                  borderColor: '#dc2626 !important',
                                  borderWidth: '2px !important',
                                  animation: 'shake 0.5s ease-in-out',
                                },
                                '&:hover fieldset': {
                                  borderColor: '#dc2626 !important',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#dc2626 !important',
                                },
                                backgroundColor: '#fef2f2',
                              },
                              '& .MuiFormHelperText-root': {
                                color: '#dc2626 !important',
                                fontWeight: 'bold',
                              },
                            }),
                          }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon name="Email" sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Grid>
                    </Grid>
                  </Box>

                  {/* Sección 4: Datos de Acceso */}
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" align="center" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
                      Datos de Acceso
                    </Typography>
                    <Grid container spacing={3}>
                      <Grid size={{ xs: 12 }}>
                        <StyledTextField
                          fullWidth
                          label="Usuario"
                          variant="outlined"
                          {...form.register("username")}
                          onChange={(e) => {
                            // Llamar al onChange original de react-hook-form
                            form.register("username").onChange(e);
                            // Limpiar error de username cuando el usuario escriba
                            if (conflictFields.username) {
                              setConflictFields(prev => ({ ...prev, username: false }));
                            }
                          }}
                          error={!!form.formState.errors.username || conflictFields.username}
                          helperText={
                            conflictFields.username 
                              ? "⚠️ Este nombre de usuario ya está registrado en el sistema" 
                              : form.formState.errors.username?.message
                          }
                          placeholder="Ingrese su nombre de usuario"
                          sx={{
                            ...(conflictFields.username && {
                              '& .MuiOutlinedInput-root': {
                                '& fieldset': {
                                  borderColor: '#dc2626 !important',
                                  borderWidth: '2px !important',
                                  animation: 'shake 0.5s ease-in-out',
                                },
                                '&:hover fieldset': {
                                  borderColor: '#dc2626 !important',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#dc2626 !important',
                                },
                                backgroundColor: '#fef2f2',
                              },
                              '& .MuiFormHelperText-root': {
                                color: '#dc2626 !important',
                                fontWeight: 'bold',
                              },
                            }),
                          }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon name="AccountCircle" sx={{ color: "#64748b" }} />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Grid>

                      <Grid size={{ xs: 12 }}>
                        <Box>
                          <StyledTextField
                            fullWidth
                            label="Contraseña"
                            type={showPassword ? "text" : "password"}
                            variant="outlined"
                            {...form.register("password")}
                            error={!!form.formState.errors.password}
                            helperText={form.formState.errors.password?.message}
                            inputProps={{ maxLength: 64 }}
                            placeholder="Mínimo 8 caracteres"
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Icon name="Lock" sx={{ color: "#64748b" }} />
                                </InputAdornment>
                              ),
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    onClick={() => setShowPassword(!showPassword)}
                                    edge="end"
                                    sx={{ color: "#64748b" }}
                                  >
                                    {showPassword ? <Icon name="VisibilityOff" /> : <Icon name="Visibility" />}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            }}
                          />
                          <PasswordStrengthIndicator password={form.watch("password") || ""} />
                          <Typography
                            variant="caption"
                            sx={{
                              display: 'block',
                              mt: 1,
                              color: '#64748b',
                              fontSize: '0.75rem',
                              lineHeight: 1.2,
                            }}
                          >
                            Debe incluir: mayúsculas, minúsculas, números y símbolos (!@#$%^&*(),.?":{}|&lt;&gt;)
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </Box>

                  {/* Botón de envío */}
                  <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                    <AnimatedButton
                      type="submit"
                      variant="contained"
                      disabled={!isFormFilled || isLoading}
                      sx={{
                        px: 6,
                        py: 1,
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

                  {/* Texto de redirección al login */}
                  <Box sx={{ 
                    display: "flex", 
                    justifyContent: "center", 
                    mt: 2,
                  }}>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#64748b",
                        textAlign: "center",
                        fontSize: "0.9rem",
                      }}
                    >
                      ¿Ya tienes cuenta?{" "}
                      <Typography
                        component="span"
                        sx={{
                          color: "#1976d2",
                          fontWeight: "600",
                          cursor: "pointer",
                          textDecoration: "underline",
                          '&:hover': {
                            color: "#1565c0",
                            textDecoration: "underline",
                          },
                        }}
                        onClick={() => router.push('/password/login')}
                      >
                        Inicia Sesión
                      </Typography>
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Fade>
      </Container>

      {/* Success/Error Snackbar */}
      <Snackbar
        open={showAlert}
        autoHideDuration={6000}
        onClose={() => setShowAlert(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShowAlert(false)}
          severity={successMessage ? 'success' : 'error'}
          sx={{ width: '100%' }}
        >
          {successMessage || errorMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
