'use client';

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import FloatingChat from './chat/FloatingChat';

interface ChatProviderProps {
  children: React.ReactNode;
}

const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const { user, token, isAuthenticated } = useAuth();

  // Preparar datos del usuario para el chat
  const chatUser = React.useMemo(() => {
    if (!isAuthenticated || !user || !token) {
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
  }, [user, token, isAuthenticated]);

  return (
    <>
      {children}
      {/* Mostrar chat para usuarios autenticados (clientes y admins) */}
      {chatUser && (
        <FloatingChat user={chatUser} />
      )}
    </>
  );
};

export default ChatProvider;