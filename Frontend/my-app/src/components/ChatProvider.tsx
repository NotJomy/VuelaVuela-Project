'use client';

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import FloatingChat from './chat/FloatingChat';

interface ChatProviderProps {
  children: React.ReactNode;
}

const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const { user, token, isAuthenticated } = useAuth();
  const [backendAvailable, setBackendAvailable] = React.useState<boolean | null>(null);

  // Verificar conectividad del backend
  React.useEffect(() => {
    const checkBackendConnectivity = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 
          (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
            ? 'https://vuelavuela-project.onrender.com/api' 
            : 'http://localhost:4000/api');
        const response = await fetch(`${apiUrl}/health`, { 
          method: 'GET',
          signal: AbortSignal.timeout(3000) // Timeout de 3 segundos
        });
        setBackendAvailable(response.ok);
      } catch (error) {
        console.log('ℹ️ Backend no disponible - Chat deshabilitado');
        setBackendAvailable(false);
      }
    };

    checkBackendConnectivity();
  }, []);

  // Preparar datos del usuario para el chat
  const chatUser = React.useMemo(() => {
    if (!isAuthenticated || !user || !token || !backendAvailable) {
      return null;
    }

    // Mapear los datos del usuario al formato esperado por el chat
    const userType = user.rol === 'admin' ? 'admin' : 'client';
    // Buscar el ID en diferentes campos posibles
    const userId = user.rol === 'admin' 
      ? (user.idadmin || user.id)
      : (user.idcliente || user.id);

    if (!userId) {
      return null;
    }

    const chatUserData = {
      id: typeof userId === 'string' ? parseInt(userId) : userId,
      token,
      nombre: user.nombre || '',
      apellido: user.apellido || '',
      userType
    };

    return chatUserData;
  }, [user, token, isAuthenticated, backendAvailable]);

  return (
    <>
      {children}
      {/* Mostrar chat solo si el backend está disponible, el usuario está autenticado Y es un cliente */}
      {chatUser && backendAvailable && user?.rol !== 'admin' && (
        <FloatingChat user={chatUser} />
      )}
    </>
  );
};

export default ChatProvider;