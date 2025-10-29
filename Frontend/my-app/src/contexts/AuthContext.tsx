"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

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
  const router = useRouter();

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
    const loadUserSession = async () => {
      try {
        // Prioridad 1: Verificar token JWT real
        const savedToken = localStorage.getItem('vuelavuela_token');
        const savedUser = localStorage.getItem('vuelavuela_user');

        if (savedToken && savedUser) {
          try {
            // Verificar que el token JWT no haya expirado
            if (!isTokenExpired(savedToken)) {
              const userData = JSON.parse(savedUser);
              setUser(userData);
              setToken(savedToken);
            } else {
              localStorage.removeItem('vuelavuela_token');
              localStorage.removeItem('vuelavuela_user');
              localStorage.removeItem('token'); // Limpiar token legacy
            }
          } catch (parseError) {
            console.error('❌ Error parsing user data:', parseError);
            localStorage.removeItem('vuelavuela_token');
            localStorage.removeItem('vuelavuela_user');
            localStorage.removeItem('token');
          }
        } else if (savedToken && !savedUser) {
          // Caso: Solo tenemos token JWT, intentar decodificar
          const userData = decodeJWT(savedToken);
          if (userData && !isTokenExpired(savedToken)) {
            setUser(userData);
            setToken(savedToken);
            localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
          } else {
            localStorage.removeItem('vuelavuela_token');
            localStorage.removeItem('token');
          }
        }
      } catch (error) {
        console.error('❌ Error crítico cargando sesión:', error);
        // Limpiar todo en caso de error crítico
        localStorage.removeItem('vuelavuela_user');
        localStorage.removeItem('vuelavuela_token');
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    loadUserSession();
  }, []);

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
          router.push('/');
        }
      }
      // Admin y Root: permitir que cada página maneje sus propias redirecciones
      // Esto evita conflictos con los useEffect de las páginas individuales
    }, 100);
  }, [user, loading, router]);

  const login = async (loginData: any) => {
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
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
            console.log('🔗 URL de API siendo usada:', apiUrl);
            const response = await fetch(`${apiUrl}/admins`, {
              headers: {
                'Authorization': `Bearer ${loginData}`
              }
            });
            
            console.log('📡 Response status:', response.status);
            
            if (response.ok) {
              const admins = await response.json();
              console.log('📋 Admins obtenidos del backend:', admins);
              console.log('🔍 Buscando admin con usuario:', decodedData.usuario);
              
              // Buscar el admin actual por usuario
              const currentAdmin = admins.find((admin: any) => admin.usuario === decodedData.usuario);
              
              if (currentAdmin) {
                console.log('✅ Datos completos del admin obtenidos:', currentAdmin);
                console.log('🔍 idadmin del admin encontrado:', currentAdmin.idadmin);
                console.log('🔍 Tipo de idadmin:', typeof currentAdmin.idadmin);
                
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
                  // Agregar otros campos si están disponibles
                };
                
                console.log('✅ userData final creado:', JSON.stringify(userData, null, 2));
              } else {
                console.error('❌ No se encontró el admin en la base de datos para usuario:', decodedData.usuario);
                console.error('❌ Admins disponibles:', admins.map((a: any) => a.usuario));
                console.error('❌ Comparando con decodedData.usuario:', decodedData.usuario);
                console.error('❌ Lista completa de admins:', JSON.stringify(admins, null, 2));
                userData = decodedData;
              }
            } else {
              const errorText = await response.text();
              console.error('❌ Error obteniendo datos del admin:', response.status, errorText);
              console.log('⚠️ Usando datos del JWT como fallback');
              
              // Si no podemos obtener datos del backend, usar los del JWT con ID mapeado
              userData = {
                ...decodedData,
                idadmin: typeof decodedData.id === 'number' ? decodedData.id : parseInt(String(decodedData.id))
              };
            }
          } catch (error) {
            console.error('❌ Error en petición de datos admin:', error);
            console.log('⚠️ Backend no disponible, usando datos del JWT como fallback');
            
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
        
        console.log('💾 Guardando userData en localStorage:', JSON.stringify(userData, null, 2));
        localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
      }
      // Verificar si es un objeto cliente
      else if (loginData && typeof loginData === 'object' && loginData.idcliente) {
        console.log('👤 Login de cliente');
        userData = {
          id: loginData.idcliente,
          idcliente: loginData.idcliente, // Para compatibilidad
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
        // Preservar el token JWT real del login si existe
        const existingJWTToken = localStorage.getItem('vuelavuela_token');
        if (existingJWTToken && existingJWTToken.includes('.') && existingJWTToken.split('.').length === 3) {
          console.log('✅ Preservando token JWT existente para cliente');
          setToken(existingJWTToken);
        } else {
          console.error('❌ No hay token JWT válido para cliente');
          setToken(null);
        }
        localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
      }
      // Verificar si es un objeto admin (verificar ambos formatos de ID por compatibilidad)
      else if (loginData && typeof loginData === 'object' && (loginData.idadmin || loginData.idAdmin)) {
        console.log('👨‍💼 Login de administrador');
        const adminId = loginData.idadmin || loginData.idAdmin; // Usar el que esté disponible
        console.log('🆔 ID de admin detectado:', adminId);
        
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
          console.log('✅ Preservando token JWT existente para admin');
          setToken(existingJWTToken);
        } else {
          console.error('❌ No hay token JWT válido para admin');
          setToken(null);
        }
        
        localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
      }
      // Verificar si es datos de root
      else if (loginData && typeof loginData === 'object' && (loginData.rol === 'root' || loginData.usuario === 'root')) {
        console.log('🔑 Login de root');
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
          console.error('❌ No hay token JWT válido para root');
          setToken(null);
        }
        localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
      }
      else {
        throw new Error('Formato de datos de login no reconocido');
      }
      
      setUser(userData);
      console.log('✅ Usuario autenticado:', userData);
      
      // Trigger inmediato para verificación de perfil si es admin
      if (userData.rol === 'admin' && userData.idadmin) {
        console.log('🔄 Admin logueado, perfil establecido correctamente');
      }
      
    } catch (error) {
      console.error('❌ Error en login:', error);
      throw error;
    }
  };

  const logout = () => {
    console.log('🚪 Cerrando sesión');
    setUser(null);
    setToken(null);
    
    // Limpiar todo el localStorage relacionado con la sesión
    localStorage.removeItem('vuelavuela_user');
    localStorage.removeItem('vuelavuela_token');
    localStorage.removeItem('token'); // Legacy token
    
    console.log('🧹 localStorage limpiado completamente');
    
    // Redirigir al login en lugar de home para mayor seguridad
    router.push('/password/login');
  };

  // Función para refrescar datos del usuario desde el backend
  const refreshUserData = async () => {
    if (!user || !token) return;
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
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
            // Procesar imagen si existe como array buffer
            let imagenBase64 = currentAdmin.imagen;
            if (currentAdmin.imagen && Array.isArray(currentAdmin.imagen?.data)) {
              const buffer = currentAdmin.imagen.data;
              imagenBase64 = btoa(String.fromCharCode.apply(null, buffer));
            }
            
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
            // Procesar imagen si existe como array buffer
            let imagenBase64 = currentCliente.imagen;
            if (currentCliente.imagen && Array.isArray(currentCliente.imagen?.data)) {
              const buffer = currentCliente.imagen.data;
              imagenBase64 = btoa(String.fromCharCode.apply(null, buffer));
            }
            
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
  const isAuthenticated = !!user && !!token;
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