"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { processImageFromAPI } from '../utils/imageUtils';

// Interfaz para usuario autenticado (puede ser root, admin o cliente)
interface User {
  id: string | number;
  usuario: string;
  rol: 'root' | 'admin' | 'cliente';
  tabla: 'root' | 'administrador' | 'cliente';
  // IDs específicos para compatibilidad
  idcliente?: number;
  idadmin?: number;
  // Datos adicionales del cliente cuando está disponible
  nombre?: string;
  apellido?: string;
  correo?: string;
  pais?: string;
  cedula?: number;
  fechaNacimiento?: string;
  genero?: string;
  direccionFacturacion?: string;
  estado?: string;
  ciudad?: string;
  activo?: boolean;
  imagen?: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isRoot: boolean;
  isAdmin: boolean;
  isCliente: boolean;
  login: (userData: any) => Promise<void>; // Acepta cualquier tipo de datos de usuario
  logout: () => void;
  loading: boolean;
  checkProfileCompletion: () => Promise<boolean>; // Nueva función para verificar perfil
  refreshUserData: () => Promise<void>; // Nueva función para refrescar datos del usuario
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false); // Nueva bandera

  // Verificar si el token JWT está expirado
  const isTokenExpired = (token: string): boolean => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const decoded = JSON.parse(jsonPayload);
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Si no tiene exp, considerarlo válido (para tokens legacy)
      if (!decoded.exp) {
        return false;
      }
      
      return decoded.exp < currentTime;
    } catch (error) {
      console.error('Error verificando expiración del JWT:', error);
      return true; // Si hay error, considerarlo expirado por seguridad
    }
  };

  // Decodificar JWT token
  const decodeJWT = (token: string): User | null => {
    try {
      // Verificar si el token está expirado
      if (isTokenExpired(token)) {
        console.log('🚫 Token expirado, cerrando sesión automáticamente');
        logout();
        return null;
      }

      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const decoded = JSON.parse(jsonPayload);
      return {
        id: decoded.id,
        usuario: decoded.usuario,
        rol: decoded.rol,
        tabla: decoded.tabla
      };
    } catch (error) {
      return null;
    }
  };

  // Cargar usuario del localStorage al iniciar
  useEffect(() => {
    // No cargar sesión si estamos en proceso de login
    if (isLoggingIn) {
      console.log('🔄 useEffect: Saltando carga porque está haciendo login...');
      return;
    }
    
    const loadUserSession = async () => {
      console.log('🔄 useEffect: Iniciando carga de sesión...');
      try {
        // Prioridad 1: Verificar token JWT real
        const savedToken = localStorage.getItem('vuelavuela_token');
        const savedUser = localStorage.getItem('vuelavuela_user');
        
        console.log('🔄 useEffect: Datos encontrados en localStorage:', {
          hasSavedToken: !!savedToken,
          hasSavedUser: !!savedUser,
          savedUser: savedUser ? JSON.parse(savedUser) : null
        });
        
        if (savedToken && savedUser) {
          try {
            // Verificar que el token JWT no haya expirado
            if (!isTokenExpired(savedToken)) {
              let userData = JSON.parse(savedUser);
              
              // CORRECCIÓN: Asegurar que idcliente esté presente para clientes
              if (userData.rol === 'cliente') {
                console.log('🔄 Cargando cliente desde localStorage:', userData);
                
                // Si no tiene idcliente pero tiene id, usar id como idcliente
                if (!userData.idcliente && userData.id) {
                  userData.idcliente = typeof userData.id === 'number' ? userData.id : parseInt(userData.id);
                  console.log('✅ Corrigiendo idcliente desde id:', userData.idcliente);
                }
                
                // Si aún no tiene idcliente válido, hay un problema grave
                if (!userData.idcliente || userData.idcliente <= 0) {
                  console.error('❌ Cliente sin idcliente válido, limpiando sesión:', userData);
                  localStorage.removeItem('vuelavuela_token');
                  localStorage.removeItem('vuelavuela_user');
                  localStorage.removeItem('token');
                  return;
                }
                
                // Asegurar que el objeto tenga estructura correcta
                userData = {
                  ...userData,
                  id: userData.idcliente,
                  idcliente: userData.idcliente
                };
                console.log('✅ Cliente corregido desde localStorage:', userData);
              }
              
              console.log('✅ useEffect: Estableciendo usuario desde localStorage:', userData);
              setUser(userData);
              setToken(savedToken);
            } else {
              localStorage.removeItem('vuelavuela_token');
              localStorage.removeItem('vuelavuela_user');
              localStorage.removeItem('token'); // Limpiar token legacy
            }
          } catch (parseError) {
            localStorage.removeItem('vuelavuela_token');
            localStorage.removeItem('vuelavuela_user');
            localStorage.removeItem('token');
          }
        } else if (savedToken && !savedUser) {
          // Caso: Solo tenemos token JWT, intentar decodificar
          const userData = decodeJWT(savedToken);
          if (userData && !isTokenExpired(savedToken)) {
            // CORRECCIÓN: Para clientes, asegurar idcliente
            if (userData.rol === 'cliente') {
              if (!userData.idcliente && userData.id) {
                userData.idcliente = typeof userData.id === 'number' ? userData.id : parseInt(String(userData.id));
              }
              
              if (!userData.idcliente) {
                localStorage.removeItem('vuelavuela_token');
                localStorage.removeItem('token');
                return;
              }
            }
            
            setUser(userData);
            setToken(savedToken);
            localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
          } else {
            localStorage.removeItem('vuelavuela_token');
            localStorage.removeItem('token');
          }
        }
      } catch (error) {
        // Limpiar todo en caso de error crítico
        localStorage.removeItem('vuelavuela_user');
        localStorage.removeItem('vuelavuela_token');
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    loadUserSession();
  }, [isLoggingIn]); // Agregar isLoggingIn como dependencia

  // Verificar periódicamente la validez del token
  useEffect(() => {
    if (!token) return;

    // Solo verificar tokens JWT reales (no los tokens estáticos como 'cliente_authenticated')
    if (token.includes('.') && token.split('.').length === 3) {
    const checkTokenValidity = () => {
      if (isTokenExpired(token)) {
        logout();
      }
    };

    // Verificar inmediatamente
    checkTokenValidity();

    // Verificar cada 5 minutos
    const interval = setInterval(checkTokenValidity, 5 * 60 * 1000);

      return () => clearInterval(interval);
    }
  }, [token]);

  // Redirección automática según el rol del usuario (solo para casos críticos)
  useEffect(() => {
    if (!user || loading) return;

    const currentPath = window.location.pathname;

    // Evitar redirecciones en rutas de autenticación
    const authRoutes = ['/password/login', '/password/register', '/password/forgot', '/password/reset'];
    if (authRoutes.some(route => currentPath.startsWith(route))) {
      return;
    }

    // Solo redirigir en casos realmente necesarios, con un pequeño delay para evitar conflicts
    setTimeout(() => {
      // Solo redirigir clientes que intentan acceder a paneles de admin
      if (user.rol === 'cliente') {
        const restrictedRoutes = ['/panel-admin', '/panel-root'];
        const isInRestrictedRoute = restrictedRoutes.some(route => currentPath.startsWith(route));
        
        if (isInRestrictedRoute) {
          window.location.href = '/';
        }
      }
    }, 100);
  }, [user, loading]);

  const login = async (loginData: any) => {
    setIsLoggingIn(true); // Marcar que estamos haciendo login
    try {
      let userData: User;
      
      // Verificar si es un token JWT (para root/admin)
      if (typeof loginData === 'string') {
        const decodedData = decodeJWT(loginData);
        if (!decodedData) {
          throw new Error('Token JWT inválido');
        }
        
        // Para administradores, necesitamos obtener el idadmin del backend
        if (decodedData.rol === 'admin') {
          try {
            // Hacer petición para obtener datos completos del admin
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 
              (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
                ? 'https://vuelavuela-project.onrender.com/api' 
                : 'http://localhost:4000/api');
            const response = await fetch(`${apiUrl}/admins`, {
              headers: {
                'Authorization': `Bearer ${loginData}`
              }
            });
            
            if (response.ok) {
              const admins = await response.json();
              
              // Buscar el admin actual por usuario
              const currentAdmin = admins.find((admin: any) => admin.usuario === decodedData.usuario);
              
              if (currentAdmin) {
                userData = {
                  id: currentAdmin.idadmin,
                  idadmin: currentAdmin.idadmin,
                  usuario: currentAdmin.usuario,
                  rol: 'admin',
                  tabla: 'administrador',
                  nombre: currentAdmin.nombre,
                  apellido: currentAdmin.apellido,
                  correo: currentAdmin.correo,
                  cedula: currentAdmin.cedula,
                };
              } else {
                userData = decodedData;
              }
            } else {
              // Si no podemos obtener datos del backend, usar los del JWT con ID mapeado
              userData = {
                ...decodedData,
                idadmin: typeof decodedData.id === 'number' ? decodedData.id : parseInt(String(decodedData.id))
              };
            }
          } catch (error) {
            // Si no podemos conectar con el backend, usar los datos del JWT
            userData = {
              ...decodedData,
              idadmin: typeof decodedData.id === 'number' ? decodedData.id : parseInt(String(decodedData.id))
            };
          }
        } else {
          userData = decodedData;
        }
        
        setToken(loginData); // Mantener el token JWT real
        localStorage.setItem('vuelavuela_token', loginData); // Guardar el token JWT real
        localStorage.setItem('token', loginData); // También guardar en 'token' para compatibilidad
        
        localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
      }
      // Verificar si es un objeto cliente o admin
      else if (loginData && typeof loginData === 'object' && loginData.usuario) {
        // Determinar el tipo de usuario basado en la estructura de datos
        const isAdmin = loginData.rol === 'admin' || 
                       loginData.idadmin || 
                       loginData.idAdmin ||
                       loginData.userType === 'admin';
        
        const isClient = loginData.rol === 'cliente' || 
                        loginData.idcliente || 
                        (!isAdmin && loginData.usuario);
        
        if (isAdmin) {
          // Manejar login de admin
          const adminId = loginData.idadmin || loginData.idAdmin || loginData.id;
          
          userData = {
            id: adminId,
            idadmin: adminId,
            usuario: loginData.usuario,
            rol: 'admin',
            tabla: 'administrador',
            nombre: loginData.nombre,
            apellido: loginData.apellido,
            correo: loginData.correo,
            pais: loginData.pais,
            cedula: loginData.cedula,
            fechaNacimiento: loginData.fechaNacimiento,
            genero: loginData.genero,
            direccionFacturacion: loginData.direccionFacturacion,
            estado: loginData.estado,
            ciudad: loginData.ciudad,
            activo: loginData.activo,
            imagen: loginData.imagen
          };

          // Preservar token JWT si existe
          const existingJWTToken = localStorage.getItem('vuelavuela_token');
          if (existingJWTToken && existingJWTToken.includes('.') && existingJWTToken.split('.').length === 3) {
            setToken(existingJWTToken);
          } else {
            setToken(null);
          }

          localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
        }
        else if (isClient) {
          // Manejar login de cliente
          let idcliente = loginData.idcliente;
          
          // Si no tiene idcliente pero tiene id, usar id
          if (!idcliente && loginData.id) {
            idcliente = loginData.id;
          }
          
          // Convertir a número si es string
          if (typeof idcliente === 'string') {
            idcliente = parseInt(idcliente);
          }
          
          // Si aún no tenemos un idcliente válido, usar hash del usuario como ID temporal
          if (!idcliente || isNaN(idcliente) || idcliente <= 0) {
            // Generar un ID temporal basado en el usuario
            idcliente = Math.abs(loginData.usuario.toLowerCase().split('').reduce((hash: number, char: string) => {
              return ((hash << 5) - hash + char.charCodeAt(0)) & 0xffffffff;
            }, 0)) || 1;
          }

          userData = {
            id: idcliente,
            idcliente: idcliente,
            usuario: loginData.usuario,
            rol: 'cliente',
            tabla: 'cliente',
            nombre: loginData.nombre,
            apellido: loginData.apellido,
            correo: loginData.correo,
            pais: loginData.pais,
            cedula: loginData.cedula,
            fechaNacimiento: loginData.fechaNacimiento,
            genero: loginData.genero,
            direccionFacturacion: loginData.direccionFacturacion,
            estado: loginData.estado,
            ciudad: loginData.ciudad,
            activo: loginData.activo,
            imagen: loginData.imagen
          };

          // Preservar token JWT si existe
          const existingJWTToken = localStorage.getItem('vuelavuela_token');
          if (existingJWTToken && existingJWTToken.includes('.') && existingJWTToken.split('.').length === 3) {
            setToken(existingJWTToken);
          } else {
            setToken(null);
          }

          localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
        } else {
          throw new Error('No se pudo determinar el tipo de usuario');
        }
      }
      // Verificar si es un objeto admin (verificar ambos formatos de ID por compatibilidad)
      else if (loginData && typeof loginData === 'object' && (loginData.idadmin || loginData.idAdmin)) {
        const adminId = loginData.idadmin || loginData.idAdmin; // Usar el que esté disponible
        
        userData = {
          id: adminId,
          idadmin: adminId, // Para compatibilidad, siempre usar lowercase
          usuario: loginData.usuario,
          rol: 'admin',
          tabla: 'administrador',
          nombre: loginData.nombre,
          apellido: loginData.apellido,
          correo: loginData.correo,
          pais: loginData.pais,
          cedula: loginData.cedula,
          fechaNacimiento: loginData.fechaNacimiento,
          genero: loginData.genero,
          direccionFacturacion: loginData.direccionFacturacion,
          estado: loginData.estado,
          ciudad: loginData.ciudad,
          activo: loginData.activo,
          imagen: loginData.imagen
        };
        
        // Preservar el token JWT si ya existe en localStorage (desde el login)
        const existingJWTToken = localStorage.getItem('vuelavuela_token');
        if (existingJWTToken && existingJWTToken.includes('.') && existingJWTToken.split('.').length === 3) {
          setToken(existingJWTToken);
        } else {
          setToken(null);
        }
        
        localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
      }
      // Verificar si es datos de root
      else if (loginData && typeof loginData === 'object' && (loginData.rol === 'root' || loginData.usuario === 'root')) {
        userData = {
          id: loginData.id || 'root',
          usuario: loginData.usuario || 'root',
          rol: 'root',
          tabla: 'root'
        };
        // Para casos legacy donde no hay token JWT pero es root
        const existingToken = localStorage.getItem('vuelavuela_token');
        if (existingToken) {
          setToken(existingToken);
        } else {
          setToken(null);
        }
        localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
      }
      else {
        throw new Error('Formato de datos de login no reconocido');
      }
      
      setUser(userData);
      
      // Trigger inmediato para verificación de perfil si es admin
      if (userData.rol === 'admin' && userData.idadmin) {
        // Admin logueado, perfil establecido correctamente
      }
      
    } catch (error) {
      console.error('❌ Error en login:', error);
      throw error;
    } finally {
      setIsLoggingIn(false); // Desmarcar cuando termine (exitoso o con error)
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    
    // Limpiar todo el localStorage relacionado con la sesión
    localStorage.removeItem('vuelavuela_user');
    localStorage.removeItem('vuelavuela_token');
    localStorage.removeItem('token'); // Legacy token
    
    // Redirigir al login usando window.location en lugar de router para evitar dependencias
    window.location.href = '/password/login';
  };

  // Función para refrescar datos del usuario desde el backend
  const refreshUserData = async () => {
    if (!user || !token) return;
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 
        (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
          ? 'https://vuelavuela-project.onrender.com/api' \n          : 'http://localhost:4000/api');
      let endpoint = '';
      
      // Determinar el endpoint según el rol del usuario
      if (user.rol === 'admin') {
        endpoint = '/admins';
      } else if (user.rol === 'cliente') {
        endpoint = '/clientes';
      } else {
        return; // No refrescar para rol root
      }
      
      const response = await fetch(`${apiUrl}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        let updatedUser: User | null = null;
        
        if (user.rol === 'admin') {
          // Buscar el admin actual por usuario
          const currentAdmin = data.find((admin: any) => admin.usuario === user.usuario);
          if (currentAdmin) {
            // Procesar imagen de manera segura
            const imagenBase64 = processImageFromAPI(currentAdmin.imagen);
            
            updatedUser = {
              ...user,
              nombre: currentAdmin.nombre,
              apellido: currentAdmin.apellido,
              correo: currentAdmin.correo,
              cedula: currentAdmin.cedula,
              imagen: imagenBase64,
              pais: currentAdmin.pais,
              estado: currentAdmin.estado,
              ciudad: currentAdmin.ciudad,
              direccionFacturacion: currentAdmin.direccionFacturacion,
            };
          }
        } else if (user.rol === 'cliente') {
          // Buscar el cliente actual por usuario o id
          const currentCliente = data.find((cliente: any) => 
            cliente.usuario === user.usuario || cliente.idcliente === user.idcliente
          );
          if (currentCliente) {
            // Procesar imagen de manera segura
            const imagenBase64 = processImageFromAPI(currentCliente.imagen);
            
            updatedUser = {
              ...user,
              nombre: currentCliente.nombre,
              apellido: currentCliente.apellido,
              correo: currentCliente.correo,
              cedula: currentCliente.cedula,
              imagen: imagenBase64,
              pais: currentCliente.pais,
              estado: currentCliente.estado,
              ciudad: currentCliente.ciudad,
              fechaNacimiento: currentCliente.fechaNacimiento,
              genero: currentCliente.genero,
              direccionFacturacion: currentCliente.direccionFacturacion,
            };
          }
        }
        
        if (updatedUser) {
          console.log('🔄 Datos del usuario actualizados:', {
            hasImagen: !!updatedUser.imagen,
            imagenLength: updatedUser.imagen?.length
          });
          setUser(updatedUser);
          localStorage.setItem('vuelavuela_user', JSON.stringify(updatedUser));
        }
      }
    } catch (error) {
      console.error('Error refrescando datos del usuario:', error);
    }
  };

  // Función para verificar si un administrador requiere completar su perfil
  const checkProfileCompletion = async (): Promise<boolean> => {
    if (!user || user.rol !== 'admin' || !user.idadmin) {
      // Si no hay usuario pero podría estar cargando, esperar un poco
      if (!user) {
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Volver a verificar después del delay
        if (!user) {
          return false;
        }
      } else {
        return false;
      }
    }

    try {
      // Buscar el token JWT real en diferentes ubicaciones
      let authToken = localStorage.getItem('vuelavuela_token') || localStorage.getItem('token') || token;
      
      // Si no hay token JWT válido, intentar verificar con la sesión actual
      if (!authToken || !authToken.includes('.') || authToken === 'admin_authenticated') {
        console.log('⚠️ Admin sin token JWT válido, intentando verificar con API usando sesión actual.');
        
        // Intentar hacer la verificación sin token de autorización
        const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/admins/${user.idadmin}/profile-completion`;
        
        try {
          const response = await fetch(apiUrl, {
            method: 'GET',
            credentials: 'include', // Incluir cookies de sesión si las hay
            headers: {
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const data = await response.json();
            return data.requiere_completar_perfil;
          } else if (response.status === 401 || response.status === 403) {
            // Si falla la autenticación, permitir acceso ya que el usuario ya está logueado en el frontend
            console.log('⚠️ Verificación de backend falló, pero usuario ya autenticado en frontend. Permitiendo acceso.');
            return false;
          }
        } catch (fetchError) {
          console.log('⚠️ Error en verificación sin token, permitiendo acceso ya que usuario está autenticado.');
          return false;
        }
        
        // Si no pudimos verificar de ninguna manera, permitir acceso
        return false;
      }

      const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/admins/${user.idadmin}/profile-completion`;
      
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        return data.requiere_completar_perfil;
      } else {
        // Si es un error 401/403, probablemente el token no es válido
        if (response.status === 401 || response.status === 403) {
          console.log('⚠️ Token inválido, pero usuario autenticado en frontend. Permitiendo acceso.');
          return false;
        }
        
        return false;
      }
    } catch (error) {
      console.error('❌ Error verificando completitud del perfil:', error);
      // En caso de error de red, permitir acceso si el usuario ya está autenticado
      return false;
    }
  };

  // Computed properties para roles
  // Para clientes, verificar si tienen idcliente válido, para otros roles requerir token
  
  // CORRECCIÓN CRÍTICA: Asegurar que idcliente esté presente SOLO para clientes
  if (user && user.rol === 'cliente' && (!user.idcliente || user.idcliente <= 0)) {
    console.log('🔧 Corrigiendo usuario cliente sin idcliente:', user);
    if (user.id) {
      const numericId = typeof user.id === 'number' ? user.id : parseInt(String(user.id));
      if (numericId > 0) {
        // Corregir el usuario agregando idcliente
        const correctedUser = { ...user, idcliente: numericId };
        setUser(correctedUser);
        // También actualizar localStorage
        localStorage.setItem('vuelavuela_user', JSON.stringify(correctedUser));
        console.log('✅ Usuario corregido:', correctedUser);
      }
    }
  }
  
  const isAuthenticated = !!user && (
    (user.rol === 'cliente' && !!user.idcliente && user.idcliente > 0) || 
    (user.rol === 'admin' && !!user.idadmin && user.idadmin > 0) ||
    (user.rol === 'root' && !!token)
  );
  
  // DEBUG: Agregar logs para debuggear
  console.log('🔍 Auth State:', {
    user: user,
    userRole: user?.rol,
    idcliente: user?.idcliente,
    userId: user?.id,
    token: !!token,
    isAuthenticated: isAuthenticated,
    loading: loading
  });
  
  const isRoot = user?.rol === 'root';
  const isAdmin = user?.rol === 'admin';
  const isCliente = user?.rol === 'cliente';

  const value = {
    user,
    token,
    isAuthenticated,
    isRoot,
    isAdmin,
    isCliente,
    login,
    logout,
    loading,
    checkProfileCompletion,
    refreshUserData,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}