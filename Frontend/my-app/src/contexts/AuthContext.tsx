"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Client } from '../services/api';

interface AuthContextType {
  user: Client | null;
  isAuthenticated: boolean;
  login: (userData: Client) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);

  // Cargar usuario del localStorage al iniciar
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('vuelavuela_user');
      if (savedUser) {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        console.log('👤 Usuario cargado desde localStorage:', userData);
      }
    } catch (error) {
      console.error('Error al cargar usuario desde localStorage:', error);
      localStorage.removeItem('vuelavuela_user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (userData: Client) => {
    console.log('✅ Guardando usuario en contexto:', userData);
    setUser(userData);
    localStorage.setItem('vuelavuela_user', JSON.stringify(userData));
  };

  const logout = () => {
    console.log('🚪 Cerrando sesión');
    setUser(null);
    localStorage.removeItem('vuelavuela_user');
  };

  const value = {
    user,
    isAuthenticated: !!user,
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