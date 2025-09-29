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
      console.log('🔍 Hook useProfileCompletionCheck ejecutándose:', {
        isAdmin,
        userId: user?.idadmin,
        pathname,
        isUserAdmin: user?.rol === 'admin',
        userObject: user
      });

      // Solo verificar para administradores autenticados
      if (!isAdmin || !user?.idadmin) {
        console.log('❌ No es admin o no tiene idadmin, saltando verificación', {
          isAdmin,
          hasIdAdmin: !!user?.idadmin,
          userRol: user?.rol
        });
        return;
      }

      // No verificar si ya estamos en una ruta permitida
      const isAllowedRoute = ALLOWED_ROUTES_FOR_INCOMPLETE_PROFILE.some(route => pathname.startsWith(route));
      if (isAllowedRoute) {
        console.log('✅ Ruta permitida para perfil incompleto:', pathname);
        return;
      }

      console.log('🔄 Verificando si requiere completar perfil para admin ID:', user.idadmin);
      
      try {
        const requiresCompletion = await checkProfileCompletion();
        
        console.log('📊 Resultado verificación:', { 
          requiresCompletion, 
          adminId: user.idadmin,
          pathname: pathname
        });
        
        if (requiresCompletion) {
          console.log('🔄 Administrador requiere completar perfil, redirigiendo a /profile/setup...');
          router.push('/profile/setup');
        } else {
          console.log('✅ Perfil completo, no se requiere redirección');
        }
      } catch (error) {
        console.error('❌ Error verificando completitud del perfil:', error);
      }
    };

    // Solo ejecutar si tenemos un usuario admin válido
    if (isAdmin && user?.idadmin) {
      console.log('⏱️ Programando verificación de perfil para admin:', user.idadmin);
      // Agregar un pequeño delay para asegurar que el contexto esté completamente cargado
      const timer = setTimeout(checkAndRedirect, 200);
      return () => clearTimeout(timer);
    } else {
      console.log('🚫 No se programa verificación:', { isAdmin, hasIdAdmin: !!user?.idadmin, user: user });
    }
  }, [isAdmin, user, pathname, checkProfileCompletion, router]);

  return null; // Este hook no renderiza nada
}

// Componente que puede usarse en layouts para verificación automática
export default function ProfileCompletionGuard({ children }: { children: React.ReactNode }) {
  useProfileCompletionCheck();
  return <>{children}</>;
}