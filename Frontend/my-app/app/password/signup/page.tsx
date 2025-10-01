"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { object, string, type infer as zodInfer } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Country, State, City } from "country-state-city";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Avatar from "@mui/material/Avatar";
import LinearProgress from "@mui/material/LinearProgress";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { styled } from "@mui/material/styles";
import dayjs from "dayjs";
import { Icon } from "../../../src/components";
import { apiService, type RegistrationData } from "../../../src/services/api";
import { registerClientWithErrorHandling } from "../../../src/services/registration";
import { useAuth } from "../../../src/contexts/AuthContext";
import { TailwindStyles, cn, getInputClasses, getHelperTextClasses, getProgressBarClasses } from "../../../src/styles/tailwind-components";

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
    <div className="mt-2">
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
      <p 
        className="text-sm mt-1 font-medium block"
        style={{ color }}
      >
        {message}
      </p>
    </div>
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

// Styled components for better visual appeal with MUI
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

  // Auto-hide notifications
  useEffect(() => {
    if (showAlert) {
      const timer = setTimeout(() => setShowAlert(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [showAlert]);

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
    <div 
      className={cn(
        TailwindStyles.gradientBackground,
        "mobile-scroll-container"
      )}
      style={{
        backgroundImage: "url('/imagen_registro.jpg')",
      }}
    >
      {/* Background overlay */}
      <div className={TailwindStyles.backgroundOverlay} />

      {/* Main Content Container */}
      <div className={TailwindStyles.mainContainer}>
        <div className={cn(TailwindStyles.glassPaper, TailwindStyles.fadeIn)}>
          {/* Logo Section */}
          <div className={TailwindStyles.logoContainer}>
            <div className="flex items-center gap-4">
              <img
                src="/vvicon.png"
                alt="VuelaVuela Icon"
                className={TailwindStyles.logoIcon}
              />
              <h1 className={TailwindStyles.logoText}>
                VUELAVUELA
              </h1>
            </div>
            <p className={TailwindStyles.logoSubtext}>
              Crea tu cuenta y comienza a volar
            </p>
          </div>
          
          {/* Main Grid Container */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-6">
            {/* Left Column: Profile Image and Location Info */}
            <div className="flex flex-col space-y-6">
              {/* Profile Image Upload */}
              <div className="flex flex-col items-center space-y-4">
                <h3 className={TailwindStyles.sectionTitle}>
                  Foto de Perfil
                </h3>
                <div className="relative inline-block">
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
                </div>
                <p className="text-sm text-slate-600 text-center">
                  Haz clic en el ícono para subir una foto (máx. 5MB)
                </p>
              </div>

              {/* Sección 1: Información de Nacimiento */}
              <div className={TailwindStyles.formSection}>
                <h3 className={TailwindStyles.sectionTitle}>
                  Información de Nacimiento
                </h3>
                <div className={TailwindStyles.verticalSpacing}>
                  {/* País de nacimiento */}
                  <Autocomplete
                    options={countries}
                    autoHighlight
                    getOptionLabel={(option: any) => option.name}
                    value={selectedCountry}
                    onChange={(_, newValue: any) => {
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

                  {/* Estado/Provincia */}
                  <Autocomplete
                    options={states}
                    autoHighlight
                    getOptionLabel={(option: any) => option.name}
                    value={selectedState}
                    onChange={(_, newValue: any) => {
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

                  {/* Ciudad */}
                  <Autocomplete
                    options={cities}
                    autoHighlight
                    getOptionLabel={(option: any) => option.name}
                    value={cities.find(city => city.name === form.watch("birthCity")) || null}
                    onChange={(_, newValue: any) => {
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
                </div>
              </div>

              {/* Sección 2: Dirección de Facturación */}
              <div className={TailwindStyles.formSection}>
                <h3 className={TailwindStyles.sectionTitle}>
                  Dirección de Facturación
                </h3>
                <div className={TailwindStyles.verticalSpacing}>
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
                </div>
              </div>
            </div>

            {/* Right Column: Personal Data and Access Data */}
            <div className="flex flex-col">
              <form
                id="signup-form"
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                {/* Sección 3: Datos Personales */}
                <div className={TailwindStyles.formSection}>
                  <h3 className={TailwindStyles.sectionTitle}>
                    Datos Personales
                  </h3>
                  <div className={TailwindStyles.verticalSpacing}>
                    {/* Cédula */}
                    <div className="mb-4">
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
                    </div>

                    {/* Nombres y Apellidos */}
                    <div className={TailwindStyles.formGrid}>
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
                    </div>

                    {/* Fecha de Nacimiento y Género */}
                    <div className={TailwindStyles.formGrid}>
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
                              helperText: form.formState.errors.birthDate?.message || "Seleccione una fecha (debe ser mayor de 18 años)",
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
                    </div>

                    {/* Email */}
                    <div className="mb-4">
                      <StyledTextField
                      fullWidth
                      label="Correo Electrónico"
                      type="email"
                      variant="outlined"
                      {...form.register("email")}
                      onChange={(e) => {
                        form.register("email").onChange(e);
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
                    </div>
                  </div>
                </div>

                {/* Sección 4: Datos de Acceso */}
                <div className={TailwindStyles.formSection}>
                  <h3 className={TailwindStyles.sectionTitle}>
                    Datos de Acceso
                  </h3>
                  <div className={TailwindStyles.verticalSpacing}>
                    {/* Usuario */}
                    <div className="mb-4">
                      <StyledTextField
                      fullWidth
                      label="Usuario"
                      variant="outlined"
                      {...form.register("username")}
                      onChange={(e) => {
                        form.register("username").onChange(e);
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
                    </div>

                    {/* Contraseña */}
                    <div className="mb-4">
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
                      <p className="text-sm text-slate-600 mt-1">
                        Debe incluir: mayúsculas, minúsculas, números y símbolos (!@#$%^&*(),.?":{}|&lt;&gt;)
                      </p>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Botón de registro y mensaje de redirección - Centrados en todo el contenedor */}
          <div className="mt-8">
            {/* Botón de envío */}
            <div className="flex justify-center">
              <button
                type="submit"
                form="signup-form"
                disabled={!isFormFilled || isLoading}
                className={TailwindStyles.primaryButton}
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className={cn(TailwindStyles.loadingSpinner, "w-5 h-5")} />
                    <span>Registrando...</span>
                  </div>
                ) : (
                  "Crear Cuenta"
                )}
              </button>
            </div>

            {/* Texto de redirección al login */}
            <div className="flex justify-center mt-4">
              <p className="text-sm text-slate-600 text-center">
                ¿Ya tienes cuenta?{" "}
                <span
                  onClick={() => router.push('/password/login')}
                  className="text-blue-600 font-semibold cursor-pointer hover:text-blue-800 underline"
                >
                  Inicia Sesión
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Success/Error Notifications */}
      {showAlert && (
        <div className={cn(
          successMessage ? TailwindStyles.successNotification : TailwindStyles.errorNotification
        )}>
          <Icon name={successMessage ? "CheckCircle" : "Info"} />
          <span className="ml-2">{successMessage || errorMessage}</span>
          <button 
            onClick={() => setShowAlert(false)}
            className={TailwindStyles.notificationCloseButton}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
