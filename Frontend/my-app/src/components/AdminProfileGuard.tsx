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
 * 
 * NOTA: Este componente está actualmente DESHABILITADO.
 * Se removió de todas las páginas del panel admin por solicitud del usuario
 * para evitar mostrar mensajes de verificación al acceder a los módulos.
 */
export default function AdminProfileGuard({ 
  children, 
  redirectTo = '/profile/setup' 
}: AdminProfileGuardProps) {
  const { user, checkProfileCompletion, loading } = useAuth();
  const [needsCompletion, setNeedsCompletion] = useState(false);
  const [checking, setChecking] = useState(false);
  const [debugInfo, setDebugInfo] = useState<string>('');
  const router = useRouter();

  useEffect(() => {
    // Esperar a que termine de cargar
    if (loading) {
      setDebugInfo('Cargando usuario...');
      return;
    }

    // Si es admin, verificar si necesita completar perfil
    if (user?.rol === 'admin') {
      setChecking(true);
      setDebugInfo(`Verificando perfil para admin: ${user.usuario} (ID: ${user.idadmin})`);
      
      checkProfileCompletion().then((needsProfileCompletion) => {
        setNeedsCompletion(needsProfileCompletion);
        setDebugInfo(`Verificación completada. Necesita completar: ${needsProfileCompletion}`);
        
        if (needsProfileCompletion) {
          // Agregar delay antes de redirigir para que se pueda ver el debug
          setTimeout(() => {
            console.log('🔄 AdminProfileGuard: Redirigiendo a completar perfil...');
            router.push(redirectTo);
          }, 1000); // Reducir delay a 1 segundo
        } else {
          console.log('✅ AdminProfileGuard: Perfil completo, permitiendo acceso.');
        }
        setChecking(false);
      }).catch((error) => {
        console.error('❌ Error verificando perfil en AdminProfileGuard:', error);
        setDebugInfo(`Error verificando perfil: ${error.message}`);
        // En caso de error, permitir acceso
        setNeedsCompletion(false);
        setChecking(false);
      });
    } else {
      setDebugInfo(`Usuario no es admin. Rol: ${user?.rol || 'No definido'}`);
    }
  }, [user, loading, checkProfileCompletion, router, redirectTo]);

  // Si está cargando o verificando, o es admin que necesita completar perfil, no mostrar contenido
  if (loading || checking || (user?.rol === 'admin' && needsCompletion)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">
            {loading ? 'Cargando...' : checking ? 'Verificando perfil...' : 'Redirigiendo para completar perfil...'}
          </p>
          {debugInfo && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
              <strong>Debug Info:</strong><br />
              {debugInfo}
              {user && (
                <div className="mt-2">
                  <strong>Usuario:</strong> {user.usuario}<br />
                  <strong>Rol:</strong> {user.rol}<br />
                  <strong>ID Admin:</strong> {user.idadmin}<br />
                  <strong>Token en localStorage:</strong> {localStorage.getItem('vuelavuela_token') ? 'Sí' : 'No'}
                </div>
              )}
            </div>
          )}
          {/* Botón de emergencia para saltarse la verificación */}
          {checking && (
            <button
              onClick={() => {
                setChecking(false);
                setNeedsCompletion(false);
                setDebugInfo('Verificación saltada manualmente');
              }}
              className="mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
            >
              Saltarse verificación (DEBUG)
            </button>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}