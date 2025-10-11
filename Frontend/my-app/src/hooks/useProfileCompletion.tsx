"use client";

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';

// Rutas que están permitidas para admins con perfil incompleto
const ALLOWED_ROUTES_FOR_INCOMPLETE_PROFILE = [
  '/profile/setup',
  '/password/login',
  '/'
];

export function useProfileCompletionCheck() {
  const { user, isAdmin, checkProfileCompletion } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const checkAndRedirect = async () => {
      // Solo verificar para administradores autenticados
      if (!isAdmin || !user?.idadmin) {
        return;
      }

      // No verificar si ya estamos en una ruta permitida
      const isAllowedRoute = ALLOWED_ROUTES_FOR_INCOMPLETE_PROFILE.some(route => pathname.startsWith(route));
      if (isAllowedRoute) {
        return;
      }
      
      try {
        const requiresCompletion = await checkProfileCompletion();
        
        if (requiresCompletion) {
          router.push('/profile/setup');
        }
      } catch (error) {
        console.error('❌ Error verificando completitud del perfil:', error);
      }
    };

    // Solo ejecutar si tenemos un usuario admin válido
    if (isAdmin && user?.idadmin) {
      // Agregar un pequeño delay para asegurar que el contexto esté completamente cargado
      const timer = setTimeout(checkAndRedirect, 200);
      return () => clearTimeout(timer);
    }
  }, [isAdmin, user, pathname, checkProfileCompletion, router]);

  return null; // Este hook no renderiza nada
}

// Componente que puede usarse en layouts para verificación automática
export default function ProfileCompletionGuard({ children }: { children: React.ReactNode }) {
  useProfileCompletionCheck();
  return <>{children}</>;
}