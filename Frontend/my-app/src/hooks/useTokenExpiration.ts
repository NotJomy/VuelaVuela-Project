"use client";

import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

// Hook para manejar la expiración del token
export const useTokenExpiration = () => {
  const router = useRouter();

  // Función para verificar si un token está expirado
  const isTokenExpired = useCallback((token: string): boolean => {
    try {
      if (!token || !token.includes('.') || token.split('.').length !== 3) {
        return false; // No es un JWT, no verificar
      }

      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const decoded = JSON.parse(jsonPayload);
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Si no tiene exp, considerarlo válido
      if (!decoded.exp) {
        return false;
      }
      
      return decoded.exp < currentTime;
    } catch (error) {
      console.error('Error verificando expiración del JWT:', error);
      return true;
    }
  }, []);

  // Función para limpiar sesión y redirigir
  const handleExpiredSession = useCallback(() => {
    console.log('🚫 Sesión expirada, limpiando datos y redirigiendo');
    
    // Limpiar localStorage
    localStorage.removeItem('vuelavuela_user');
    localStorage.removeItem('vuelavuela_token');
    
    // Mostrar mensaje al usuario (opcional)
    if (typeof window !== 'undefined' && window.alert) {
      window.alert('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
    }
    
    // Redirigir al home
    router.push('/');
  }, [router]);

  // Verificar token actual
  const checkCurrentToken = useCallback(() => {
    const token = localStorage.getItem('vuelavuela_token');
    if (token && isTokenExpired(token)) {
      handleExpiredSession();
      return false;
    }
    return true;
  }, [isTokenExpired, handleExpiredSession]);

  return {
    isTokenExpired,
    handleExpiredSession,
    checkCurrentToken
  };
};