'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Box, 
  Fab, 
  Paper, 
  Typography, 
  TextField, 
  IconButton, 
  Badge,
  List,
  ListItem,
  ListItemText,
  Divider,
  Button,
  Card,
  CardContent,
  Avatar,
  Chip,
  Alert,
  Collapse,
  CircularProgress
} from '@mui/material';
import { 
  Chat as ChatIcon, 
  Close as CloseIcon,
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import chatSocketService from '../../services/chatSocketService';

// Generador de IDs únicos para mensajes
let messageIdCounter = 0;
const generateUniqueMessageId = () => {
  return Date.now() * 1000 + (messageIdCounter++ % 1000);
};

// Función para asegurar que todos los mensajes tengan IDs únicos
const ensureUniqueMessageIds = (messages: Message[]): Message[] => {
  const seenIds = new Set<number>();
  return messages.map((message) => {
    if (seenIds.has(message.id)) {
      // Si el ID ya existe, generar uno nuevo
      return { ...message, id: generateUniqueMessageId() };
    }
    seenIds.add(message.id);
    return message;
  });
};

// Styled components
const FloatingChatContainer = styled(Box)(({ theme }) => ({
  position: 'fixed',
  bottom: 20,
  right: 20,
  zIndex: 1000,
}));

const ChatWindow = styled(Paper)(({ theme }) => ({
  width: 350,
  height: 500,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  boxShadow: theme.shadows[8],
  borderRadius: 12,
}));

const ChatHeader = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2),
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
}));

const MessagesContainer = styled(Box)(({ theme }) => ({
  flex: 1,
  overflowY: 'auto',
  padding: theme.spacing(1),
  backgroundColor: '#f5f5f5',
}));

const MessageBubble = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isOwn',
})<{ isOwn?: boolean }>(({ theme, isOwn }) => ({
  display: 'flex',
  justifyContent: isOwn ? 'flex-end' : 'flex-start',
  marginBottom: theme.spacing(1),
}));

const MessageContent = styled(Paper, {
  shouldForwardProp: (prop) => prop !== 'isOwn' && prop !== 'isSystem',
})<{ isOwn?: boolean; isSystem?: boolean }>(({ theme, isOwn, isSystem }) => ({
  padding: theme.spacing(1, 2),
  maxWidth: '80%',
  backgroundColor: isSystem 
    ? theme.palette.info.light 
    : isOwn 
      ? theme.palette.primary.main 
      : theme.palette.grey[100],
  color: isSystem || isOwn ? theme.palette.primary.contrastText : theme.palette.text.primary,
  borderRadius: isOwn ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
}));

const InputContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1),
  display: 'flex',
  gap: theme.spacing(1),
  borderTop: `1px solid ${theme.palette.divider}`,
}));

const AutoResponseCard = styled(Card)(({ theme }) => ({
  margin: theme.spacing(0.5, 0),
  cursor: 'pointer',
  transition: 'all 0.2s',
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
    transform: 'translateY(-1px)',
  },
}));

// Interfaces
interface Message {
  id: number;
  conversationId: number;
  senderType: 'client' | 'admin' | 'system';
  senderName: string;
  message: string;
  messageType: string;
  createdAt: string;
  isRead: boolean;
}

interface AutomatedResponse {
  id: number;
  category: string;
  question: string;
  response: string;
  menu_order: number;
}

interface FloatingChatProps {
  user?: {
    id: number;
    token: string;
    nombre: string;
    apellido: string;
  };
}

const FloatingChat: React.FC<FloatingChatProps> = ({ user }) => {
  // Estados
  const [isOpen, setIsOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [currentView, setCurrentView] = useState<'menu' | 'chat'>('menu');
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [automatedResponses, setAutomatedResponses] = useState<AutomatedResponse[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [showAutoResponses, setShowAutoResponses] = useState(true);
  
  // Referencias
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Efectos
  useEffect(() => {
    if (user && user.token) {
      initializeChat();
    }

    return () => {
      chatSocketService.disconnect();
    };
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && currentView === 'chat' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, currentView]);

  // Funciones
  const initializeChat = async () => {
    if (!user || !user.token) return;

    try {
      setIsConnecting(true);
      setConnectionError(null);

      // Conectar al servidor
      await chatSocketService.connect(user.token);
      setIsConnected(true);

      // Configurar listeners
      setupSocketListeners();

      // Solicitar respuestas automáticas
      chatSocketService.requestAutomatedResponses();

    } catch (error: any) {
      console.error('Error inicializando chat:', error);
      setConnectionError(error.message || 'Error de conexión');
      setIsConnected(false);
    } finally {
      setIsConnecting(false);
    }
  };

  const setupSocketListeners = () => {
    // Respuestas automáticas recibidas
    chatSocketService.on('automated_responses:list', (responses: AutomatedResponse[]) => {
      setAutomatedResponses(responses);
    });

    // Conversación creada o unida
    chatSocketService.on('conversation:created', (data: any) => {
      // Este listener solo maneja conversaciones creadas manualmente con "Hablar con un agente"
      // Las conversaciones de preguntas frecuentes tienen su propio handler específico
      // Por eso verificamos que NO esté ya en vista de chat
      if (currentView !== 'chat') {
        setConversationId(data.conversationId);
        setCurrentView('chat');
        addSystemMessage('Conversación iniciada. Un agente se conectará pronto.');
      }
    });

    chatSocketService.on('conversation:joined', (data: any) => {
      setConversationId(data.conversationId);
      setCurrentView('chat');
      if (data.messages && data.messages.length > 0) {
        setMessages(ensureUniqueMessageIds(data.messages));
      }
    });

    // Admin se unió
    chatSocketService.on('admin:joined', (data: any) => {
      addSystemMessage(`${data.admin.nombre} se ha unido a la conversación`);
    });

    // Mensaje recibido
    chatSocketService.on('message:received', (message: any) => {
      // Normalizar el formato del mensaje (el servidor puede enviar snake_case)
      const normalizedMessage: Message = {
        id: message.id || message.message_id,
        conversationId: message.conversationId || message.conversation_id,
        senderType: message.senderType || message.sender_type,
        senderName: message.senderName || message.sender_name,
        message: message.message,
        messageType: message.messageType || message.message_type,
        createdAt: message.createdAt || message.created_at,
        isRead: message.isRead !== undefined ? message.isRead : message.is_read
      };

      // Solo agregar mensajes que NO sean del cliente actual (evitar duplicados)
      if (normalizedMessage.senderType !== 'client') {
        setMessages(prev => {
          // Verificar si ya existe un mensaje con este ID
          const existingMessage = prev.find(m => m.id === normalizedMessage.id);
          if (existingMessage) {
            // Si existe, generar un nuevo ID
            return [...prev, { ...normalizedMessage, id: generateUniqueMessageId() }];
          }
          return [...prev, normalizedMessage];
        });
        setUnreadCount(prev => prev + 1);
      }
    });

    // Mensaje enviado confirmado
    chatSocketService.on('message:sent', (data: any) => {
      console.log('Mensaje enviado confirmado:', data);
    });

    // Conversación cerrada
    chatSocketService.on('conversation:closed', (data: any) => {
      addSystemMessage('La conversación ha sido cerrada por un administrador.');
      setTimeout(() => {
        resetChat();
      }, 3000);
    });

    // Error del chat
    chatSocketService.on('chat:error', (error: any) => {
      setConnectionError(error.message || 'Error del chat');
    });
  };

  const addSystemMessage = (message: string) => {
    const systemMessage: Message = {
      id: generateUniqueMessageId(),
      conversationId: conversationId || 0,
      senderType: 'system',
      senderName: 'Sistema',
      message,
      messageType: 'system',
      createdAt: new Date().toISOString(),
      isRead: true
    };
    setMessages(prev => [...prev, systemMessage]);
  };

  const addClientMessage = (message: string) => {
    const clientMessage: Message = {
      id: generateUniqueMessageId(),
      conversationId: conversationId || 0,
      senderType: 'client',
      senderName: `${user?.nombre} ${user?.apellido}`,
      message,
      messageType: 'text',
      createdAt: new Date().toISOString(),
      isRead: true
    };
    setMessages(prev => [...prev, clientMessage]);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetChat = () => {
    setMessages([]);
    setConversationId(null);
    setCurrentView('menu');
    setNewMessage('');
  };

  const handleToggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setUnreadCount(0);
    }
  };

  const handleStartConversation = () => {
    if (!isConnected) {
      setConnectionError('No conectado al servidor');
      return;
    }

    chatSocketService.startConversation({
      category: 'general',
      subject: 'Consulta general',
      priority: 'normal'
    });
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !conversationId || !isConnected) return;

    // Agregar mensaje propio inmediatamente (optimistic update)
    const clientMessage: Message = {
      id: generateUniqueMessageId(),
      conversationId,
      senderType: 'client',
      senderName: `${user?.nombre} ${user?.apellido}`,
      message: newMessage.trim(),
      messageType: 'text',
      createdAt: new Date().toISOString(),
      isRead: true
    };
    
    setMessages(prev => [...prev, clientMessage]);
    setNewMessage('');
    
    // Enviar al servidor
    chatSocketService.sendMessage(conversationId, clientMessage.message);
  };

  const handleSendAutomatedResponse = (response: AutomatedResponse) => {
    if (!isConnected) return;

    // Cambiar a vista de chat inmediatamente
    setCurrentView('chat');
    setShowAutoResponses(false);

    // Si no hay conversación activa, iniciar una primero
    if (!conversationId) {
      // Crear la conversación
      chatSocketService.startConversation({
        category: response.category,
        subject: response.question,
        priority: 'normal'
      });
      
      // Esperar a que se cree la conversación antes de enviar la respuesta automática
      const conversationCreatedHandler = (data: any) => {
        const newConversationId = data.conversationId;
        setConversationId(newConversationId);
        
        // Ahora que tenemos conversationId, agregar la pregunta como mensaje del cliente (azul)
        const clientMessage: Message = {
          id: generateUniqueMessageId(),
          conversationId: newConversationId,
          senderType: 'client',
          senderName: `${user?.nombre} ${user?.apellido}`,
          message: response.question,
          messageType: 'text',
          createdAt: new Date().toISOString(),
          isRead: true
        };
        setMessages(prev => [...prev, clientMessage]);
        
        // Enviar la respuesta automática al servidor
        chatSocketService.sendAutomatedResponse(response.id);
        
        // Limpiar el listener
        chatSocketService.off('conversation:created', conversationCreatedHandler);
      };
      
      chatSocketService.on('conversation:created', conversationCreatedHandler);
    } else {
      // Si ya hay conversación, agregar la pregunta
      const clientMessage: Message = {
        id: generateUniqueMessageId(),
        conversationId: conversationId,
        senderType: 'client',
        senderName: `${user?.nombre} ${user?.apellido}`,
        message: response.question,
        messageType: 'text',
        createdAt: new Date().toISOString(),
        isRead: true
      };
      setMessages(prev => [...prev, clientMessage]);
      chatSocketService.sendAutomatedResponse(response.id);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const renderMessages = () => {
    return messages.map((message) => (
      <MessageBubble key={message.id} isOwn={message.senderType === 'client'}>
        <MessageContent 
          isOwn={message.senderType === 'client'} 
          isSystem={message.senderType === 'system'}
          elevation={1}
        >
          {message.senderType !== 'client' && message.senderType !== 'system' && (
            <Typography variant="caption" display="block" sx={{ opacity: 0.8, mb: 0.5 }}>
              <AdminIcon sx={{ fontSize: 12, mr: 0.5 }} />
              {message.senderName}
            </Typography>
          )}
          {message.senderType === 'system' && (
            <Typography variant="caption" display="block" sx={{ opacity: 0.8, mb: 0.5 }}>
              <BotIcon sx={{ fontSize: 12, mr: 0.5 }} />
              Sistema
            </Typography>
          )}
          <Typography variant="body2">{message.message}</Typography>
          <Typography variant="caption" display="block" sx={{ opacity: 0.6, mt: 0.5 }}>
            {new Date(message.createdAt).toLocaleTimeString('es-ES', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </Typography>
        </MessageContent>
      </MessageBubble>
    ));
  };

  const renderMenuView = () => (
    <Box sx={{ p: 2 }}>
      {connectionError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {connectionError}
          <Button 
            size="small" 
            onClick={initializeChat}
            sx={{ ml: 1 }}
          >
            Reintentar
          </Button>
        </Alert>
      )}

      {isConnecting && (
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <CircularProgress size={20} sx={{ mr: 1 }} />
          <Typography variant="body2">Conectando...</Typography>
        </Box>
      )}

      <Typography variant="h6" gutterBottom>
        ¿En qué podemos ayudarte?
      </Typography>

      <Button
        variant="contained"
        fullWidth
        onClick={handleStartConversation}
        disabled={!isConnected || isConnecting}
        sx={{ mb: 2 }}
        startIcon={<PersonIcon />}
      >
        Hablar con un agente
      </Button>

      <Box sx={{ mb: 2 }}>
        <Button
          variant="text"
          onClick={() => setShowAutoResponses(!showAutoResponses)}
          endIcon={showAutoResponses ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          sx={{ mb: 1 }}
        >
          Preguntas frecuentes
        </Button>
        
        <Collapse in={showAutoResponses}>
          <Box sx={{ 
            maxHeight: '200px', 
            overflowY: 'auto',
            '&::-webkit-scrollbar': {
              width: '4px',
            },
            '&::-webkit-scrollbar-track': {
              background: '#f1f1f1',
              borderRadius: '10px',
            },
            '&::-webkit-scrollbar-thumb': {
              background: '#888',
              borderRadius: '10px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
              background: '#555',
            },
          }}>
            {automatedResponses.map((response) => (
              <AutoResponseCard 
                key={response.id}
                onClick={() => handleSendAutomatedResponse(response)}
              >
                <CardContent sx={{ py: 1.5 }}>
                  <Typography variant="body2" fontWeight="medium">
                    {response.question}
                  </Typography>
                  <Chip 
                    label={response.category} 
                    size="small" 
                    sx={{ mt: 0.5 }} 
                  />
                </CardContent>
              </AutoResponseCard>
            ))}
          </Box>
        </Collapse>
      </Box>

      {!isConnected && !isConnecting && (
        <Alert severity="warning">
          Desconectado del servidor. 
          <Button size="small" onClick={initializeChat} sx={{ ml: 1 }}>
            Conectar
          </Button>
        </Alert>
      )}
    </Box>
  );

  const renderChatView = () => (
    <>
      <MessagesContainer>
        {renderMessages()}
        <div ref={messagesEndRef} />
      </MessagesContainer>
      
      <InputContainer>
        <TextField
          ref={inputRef}
          fullWidth
          size="small"
          placeholder="Escribe tu mensaje..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={!isConnected}
          multiline
          maxRows={3}
        />
        <IconButton 
          color="primary" 
          onClick={handleSendMessage}
          disabled={!newMessage.trim() || !isConnected}
        >
          <SendIcon />
        </IconButton>
      </InputContainer>
    </>
  );

  if (!user) {
    return null; // No mostrar chat si no hay usuario
  }

  return (
    <FloatingChatContainer>
      {!isOpen && (
        <Fab 
          color="primary" 
          onClick={handleToggleChat}
          sx={{ 
            boxShadow: 3,
            '&:hover': { 
              transform: 'scale(1.1)' 
            }
          }}
        >
          <Badge badgeContent={unreadCount} color="error">
            <ChatIcon />
          </Badge>
        </Fab>
      )}

      {isOpen && (
        <ChatWindow>
          <ChatHeader>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: 'primary.dark' }}>
                <ChatIcon />
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight="bold">
                  VuelaVuela Chat
                </Typography>
                <Typography variant="caption">
                  {isConnected ? 'En línea' : 'Desconectado'}
                </Typography>
              </Box>
            </Box>
            
            <Box>
              {currentView === 'chat' && (
                <IconButton 
                  color="inherit" 
                  size="small"
                  onClick={() => setCurrentView('menu')}
                  sx={{ mr: 1 }}
                >
                  <ExpandMoreIcon />
                </IconButton>
              )}
              <IconButton 
                color="inherit" 
                size="small"
                onClick={handleToggleChat}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </ChatHeader>

          {currentView === 'menu' && renderMenuView()}
          {currentView === 'chat' && renderChatView()}
        </ChatWindow>
      )}
    </FloatingChatContainer>
  );
};

export default FloatingChat;