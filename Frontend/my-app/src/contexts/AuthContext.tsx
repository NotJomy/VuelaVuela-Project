"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

// Interfaz para usuario autenticado (puede ser root, admin o cliente)
interface User {
  id: string | number;
  usuario: string;
  rol: 'root' | 'admin' | 'cliente';
  tabla: 'root' | 'administrador' | 'cliente';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isRoot: boolean;
  isAdmin: boolean;
  isCliente: boolean;
  login: (token: string) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Decodificar JWT token
  const decodeJWT = (token: string): User | null => {
    try {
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
      console.error('Error decodificando JWT:', error);
      return null;
    }
  };

  // Cargar token del localStorage al iniciar
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('vuelavuela_token');
      if (savedToken) {
        const userData = decodeJWT(savedToken);
        if (userData) {
          setUser(userData);
          setToken(savedToken);
          console.log('👤 Usuario cargado desde token:', userData);
        } else {
          localStorage.removeItem('vuelavuela_token');
        }
      }
    } catch (error) {
      console.error('Error al cargar token desde localStorage:', error);
      localStorage.removeItem('vuelavuela_token');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (newToken: string) => {
    try {
      const userData = decodeJWT(newToken);
      if (userData) {
        console.log('✅ Login exitoso para:', userData.usuario, 'rol:', userData.rol);
        setUser(userData);
        setToken(newToken);
        localStorage.setItem('vuelavuela_token', newToken);
      } else {
        throw new Error('Token inválido');
      }
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  };

  const logout = () => {
    console.log('🚪 Cerrando sesión');
    setUser(null);
    setToken(null);
    localStorage.removeItem('vuelavuela_token');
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