"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../src/contexts/AuthContext';
import { ProtectedRoute, Icon } from '../../src/components';
import { TailwindStyles, cn } from '../../src/styles/tailwind-components';

export default function PanelRootPage() {
  const { user, isRoot, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  // Redireccionar usuarios no-root a la página principal
  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push('/password/login');
      return;
    }
    
    if (!isRoot) {
      console.log('❌ Acceso denegado: Usuario no es root, redirigiendo a home');
      router.replace('/');
      return;
    }
  }, [user, isRoot, authLoading, router]);

  const handleLogout = () => {
    logout();
    router.push('/password/login');
  };

  if (authLoading) {
    return (
      <div className={TailwindStyles.loadingContainer}>
        <div className="text-center">
          <div className={cn(TailwindStyles.loadingSpinner, "h-12 w-12 mx-auto")}></div>
          <p className="mt-4 text-white">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  // No mostrar nada mientras se redirecciona o si no hay usuario
  if (!user || !isRoot) {
    return null;
  }

  return (
    <ProtectedRoute requireAuth={true} allowedRoles={['root']}>
      <div 
        className={cn("mobile-scroll-container")}
        style={{
          background: "linear-gradient(135deg, #fecaca 0%, #fca5a5 25%, #f87171 50%, #ef4444 75%, #dc2626 100%)",
          minHeight: "100vh",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
          position: "relative",
          overflow: "auto"
        }}
      >
        {/* Main Content Container */}
        <div className="w-full max-w-6xl mx-auto">
          <div className={cn(TailwindStyles.glassPaper, TailwindStyles.fadeIn)}>
            
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-red-700 mb-3">
                Panel de Control ROOT
              </h1>
              <div className="flex items-center justify-center gap-3 mt-4">
                <Icon name="SupervisorAccount" sx={{ fontSize: 48, color: '#dc2626' }} />
                <div className="text-left">
                  <p className="text-xl font-bold text-gray-900">
                    Bienvenido, {user.usuario}
                  </p>
                  <p className="text-sm text-gray-600">
                    Rol: {user.rol?.toUpperCase() || 'ROOT'}
                  </p>
                </div>
              </div>
            </div>

            {/* Sección: Gestión de Administradores */}
            <div className={cn(TailwindStyles.formSection, "mb-6")}>
              <div className="flex items-center justify-center mb-6">
                <Icon name="AdminPanelSettings" sx={{ mr: 1.5, color: '#dc2626', fontSize: 32 }} />
                <h2 className="text-2xl font-bold text-red-600">
                  Gestión de Administradores
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Botón: Registrar Administrador */}
                <button
                  onClick={() => router.push('/panel-root/create-admin')}
                  className={cn(
                    "group relative overflow-hidden",
                    "bg-gradient-to-br from-green-500 to-green-600",
                    "hover:from-green-600 hover:to-green-700",
                    "text-white font-bold rounded-xl",
                    "p-6 shadow-lg hover:shadow-xl",
                    "transform hover:-translate-y-1 transition-all duration-300",
                    "flex flex-col items-center justify-center gap-3",
                    "min-h-[140px]"
                  )}
                >
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <Icon name="PersonAdd" sx={{ fontSize: 48 }} />
                    <span className="text-lg">Registrar Administrador</span>
                    <span className="text-xs opacity-90">Crear nuevo administrador en el sistema</span>
                  </div>
                  
                  {/* Efecto de brillo al hover */}
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                </button>

                {/* Botón: Eliminar Administrador */}
                <button
                  onClick={() => router.push('/panel-root/delete-admin')}
                  className={cn(
                    "group relative overflow-hidden",
                    "bg-gradient-to-br from-red-500 to-red-600",
                    "hover:from-red-600 hover:to-red-700",
                    "text-white font-bold rounded-xl",
                    "p-6 shadow-lg hover:shadow-xl",
                    "transform hover:-translate-y-1 transition-all duration-300",
                    "flex flex-col items-center justify-center gap-3",
                    "min-h-[140px]"
                  )}
                >
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <Icon name="Delete" sx={{ fontSize: 48 }} />
                    <span className="text-lg">Eliminar Administrador</span>
                    <span className="text-xs opacity-90">Remover administrador del sistema</span>
                  </div>
                  
                  {/* Efecto de brillo al hover */}
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                </button>
              </div>
            </div>

            {/* Sección: Opciones de Cuenta */}
            <div className={TailwindStyles.formSection}>
              <div className="flex items-center justify-center mb-6">
                <Icon name="Settings" sx={{ mr: 1.5, color: '#6b7280', fontSize: 32 }} />
                <h2 className="text-2xl font-bold text-gray-700">
                  Opciones de Cuenta
                </h2>
              </div>

              <div className="flex justify-center">
                <button
                  onClick={handleLogout}
                  className={cn(
                    "group relative overflow-hidden",
                    "bg-gradient-to-br from-gray-600 to-gray-700",
                    "hover:from-gray-700 hover:to-gray-800",
                    "text-white font-bold rounded-xl",
                    "px-8 py-4 shadow-lg hover:shadow-xl",
                    "transform hover:-translate-y-1 transition-all duration-300",
                    "flex items-center justify-center gap-3",
                    "min-w-[280px]"
                  )}
                >
                  <Icon name="Logout" sx={{ fontSize: 28 }} />
                  <span className="text-lg">Cerrar Sesión</span>
                  
                  {/* Efecto de brillo al hover */}
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                </button>
              </div>
            </div>

            {/* Badge de información */}
            <div className="mt-6 bg-red-50 border-2 border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Icon name="Security" sx={{ color: '#dc2626', fontSize: 24, mt: 0.2 }} />
                <div>
                  <p className="text-sm font-bold text-red-900">
                    Panel de Administración ROOT
                  </p>
                  <p className="text-xs text-red-700 mt-1">
                    Este panel es exclusivo para usuarios con privilegios ROOT. Todas las acciones son monitoreadas y registradas en el sistema.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
