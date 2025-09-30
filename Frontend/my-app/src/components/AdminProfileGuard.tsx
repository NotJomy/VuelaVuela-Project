"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';

interface AdminProfileGuardProps {
  children: React.ReactNode;
  redirectTo?: string;
}

/**
 * Componente que protege rutas y redirige automáticamente a admins
 * con datos temporales para que completen su perfil.
 */
export default function AdminProfileGuard({ 
  children, 
  redirectTo = '/profile/setup' 
}: AdminProfileGuardProps) {
  const { user, checkProfileCompletion, loading } = useAuth();
  const [needsCompletion, setNeedsCompletion] = useState(false);
  const [checking, setChecking] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Esperar a que termine de cargar
    if (loading) return;

    // Si es admin, verificar si necesita completar perfil
    if (user?.rol === 'admin') {
      setChecking(true);
      checkProfileCompletion().then((needsProfileCompletion) => {
        setNeedsCompletion(needsProfileCompletion);
        if (needsProfileCompletion) {
          console.log('🚨 AdminProfileGuard: Admin con datos temporales detectado - redirigiendo a', redirectTo);
          router.push(redirectTo);
        }
        setChecking(false);
      }).catch((error) => {
        console.error('❌ Error verificando perfil:', error);
        setChecking(false);
      });
    }
  }, [user, loading, checkProfileCompletion, router, redirectTo]);

  // Si está cargando o verificando, o es admin que necesita completar perfil, no mostrar contenido
  if (loading || checking || (user?.rol === 'admin' && needsCompletion)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">
            {loading ? 'Cargando...' : checking ? 'Verificando perfil...' : 'Redirigiendo para completar perfil...'}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}