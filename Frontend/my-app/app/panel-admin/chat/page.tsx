'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Badge,
  Chip,
  Divider,
  TextField,
  IconButton,
  Button,
  Card,
  CardContent,
  CardHeader,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  CircularProgress,
  Tooltip,
  AppBar,
  Toolbar
} from '@mui/material';
import {
  Chat as ChatIcon,
  Person as PersonIcon,
  Send as SendIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Analytics as AnalyticsIcon,
  PriorityHigh as PriorityIcon,
  AccessTime as TimeIcon,
  CheckCircle as CheckIcon,
  AdminPanelSettings as AdminIcon,
  SmartToy as BotIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { useAuth } from '../../../src/contexts/AuthContext';
import chatSocketService from '../../../src/services/chatSocketService';
import { ChatStatistics } from '../../../src/components';
import { useRouter } from 'next/navigation';

// Styled components
const MainContainer = styled(Box)(({ theme }) => ({
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  background: 'linear-gradient(135deg, #f8fafc 0%, #e0f2fe 50%, #dbeafe 100%)',
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '200px',
    background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 50%, #0369a1 100%)',
    opacity: 0.05,
    zIndex: 0
  }
}));

const ContentContainer = styled(Box)(({ theme }) => ({
  flex: 1,
  display: 'flex',
  overflow: 'hidden',
  position: 'relative',
  zIndex: 1
}));

const ConversationsList = styled(Paper)(({ theme }) => ({
  width: 380,
  display: 'flex',
  flexDirection: 'column',
  borderRight: 'none',
  borderRadius: '0 20px 0 0',
  backgroundColor: 'rgba(255, 255, 255, 0.95)',
  backdropFilter: 'blur(10px)',
  boxShadow: '4px 0 20px rgba(14, 165, 233, 0.1)',
  overflow: 'hidden'
}));

const ChatArea = styled(Paper)(({ theme }) => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  borderRadius: 0,
  backgroundColor: 'rgba(255, 255, 255, 0.7)',
  backdropFilter: 'blur(10px)',
  boxShadow: 'inset 0 0 30px rgba(14, 165, 233, 0.05)'
}));

const MessagesContainer = styled(Box)(({ theme }) => ({
  flex: 1,
  overflowY: 'auto',
  padding: theme.spacing(3),
  background: 'linear-gradient(180deg, rgba(248, 250, 252, 0.5) 0%, rgba(241, 245, 249, 0.8) 100%)',
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `radial-gradient(circle at 20% 50%, rgba(14, 165, 233, 0.03) 0%, transparent 50%),
                      radial-gradient(circle at 80% 80%, rgba(59, 130, 246, 0.03) 0%, transparent 50%)`,
    pointerEvents: 'none'
  }
}));

const MessageBubble = styled(Box)<{ isown?: string }>(({ theme, isown }) => ({
  display: 'flex',
  justifyContent: isown === 'true' ? 'flex-end' : 'flex-start',
  marginBottom: theme.spacing(2),
  animation: 'slideIn 0.3s ease-out',
  '@keyframes slideIn': {
    from: {
      opacity: 0,
      transform: isown === 'true' ? 'translateX(20px)' : 'translateX(-20px)'
    },
    to: {
      opacity: 1,
      transform: 'translateX(0)'
    }
  }
}));

const MessageContent = styled(Paper)<{ isown?: string; issystem?: string }>(({ theme, isown, issystem }) => ({
  padding: theme.spacing(1.5, 2.5),
  maxWidth: '70%',
  background: issystem === 'true'
    ? 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)'
    : isown === 'true'
      ? 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)'
      : '#ffffff',
  color: issystem === 'true' || isown === 'true' ? '#ffffff' : theme.palette.text.primary,
  borderRadius: isown === 'true' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
  boxShadow: isown === 'true' || issystem === 'true'
    ? '0 4px 12px rgba(14, 165, 233, 0.3)'
    : '0 2px 8px rgba(0, 0, 0, 0.08)',
  border: isown === 'true' || issystem === 'true' ? 'none' : '1px solid rgba(0, 0, 0, 0.05)',
  position: 'relative',
  '&::before': issystem === 'true' || isown === 'true' ? {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 'inherit',
    padding: '1px',
    background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 100%)',
    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
    WebkitMaskComposite: 'xor',
    maskComposite: 'exclude',
    pointerEvents: 'none'
  } : {}
}));

const InputContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2, 3),
  display: 'flex',
  gap: theme.spacing(1.5),
  borderTop: 'none',
  background: 'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.95) 100%)',
  backdropFilter: 'blur(10px)',
  boxShadow: '0 -4px 20px rgba(14, 165, 233, 0.08)'
}));

const StatsCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  borderRadius: '16px',
  boxShadow: '0 4px 20px rgba(14, 165, 233, 0.1)',
  overflow: 'hidden'
}));

// Interfaces
interface Conversation {
  conversation_id?: number;
  id?: number;  // Fallback in case conversation_id is not present
  client_id: number;
  admin_id?: number;
  status: 'waiting' | 'active' | 'closed';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  category: string;
  subject?: string;
  created_at: string;
  updated_at: string;
  client_name: string;
  client_lastname: string;
  client_email: string;
  admin_name?: string;
  admin_lastname?: string;
  total_messages: number;
  unread_client_messages: number;
  last_message_at?: string;
}

interface Message {
  id: number;
  conversation_id: number;
  sender_type: 'client' | 'admin' | 'system';
  sender_name: string;
  message: string;
  message_type: string;
  created_at: string;
  is_read: boolean;
}

interface ChatStats {
  conversations_waiting: number;
  conversations_active: number;
  conversations_closed_today: number;
  total_clients_today: number;
  admins_active_today: number;
  avg_satisfaction_rating?: number;
}

const AdminChatPanel: React.FC = () => {
  // Estados
  const { user, token } = useAuth();
  const router = useRouter();
  const [currentTab, setCurrentTab] = useState(0);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<ChatStats | null>(null);
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [totalUnreadMessages, setTotalUnreadMessages] = useState(0);

  // Referencias
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Efectos
  useEffect(() => {
    if (user && user.rol === 'admin' && token) {
      initializeAdminChat();
      loadConversations();
      loadStats();
    }

    return () => {
      chatSocketService.disconnect();
    };
  }, [user, token]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (selectedConversation && inputRef.current) {
      inputRef.current.focus();
    }
  }, [selectedConversation]);

  // Funciones principales
  const initializeAdminChat = async () => {
    if (!user || !token || user.rol !== 'admin') return;

    try {
      setConnectionError(null);
      await chatSocketService.connect(token);
      setIsConnected(true);
      setupSocketListeners();
      console.log('✅ Admin conectado al chat');
    } catch (error: any) {
      console.error('❌ Error conectando admin al chat:', error);
      setConnectionError(error.message);
      setIsConnected(false);
    }
  };

  const setupSocketListeners = () => {
    // Nueva conversación recibida
    chatSocketService.on('conversation:new', (data: any) => {
      console.log('🆕 Nueva conversación:', data);
      loadConversations(); // Recargar lista
      loadStats(); // Actualizar estadísticas
    });

    // Mensaje recibido
    chatSocketService.on('message:received', (message: any) => {
      console.log('📨 Mensaje recibido:', message);
      
      // Normalizar el formato del mensaje (el servidor puede enviar snake_case o camelCase)
      const normalizedMessage: Message = {
        id: message.id || message.message_id,
        conversation_id: message.conversation_id || message.conversationId,
        sender_type: message.sender_type || message.senderType,
        sender_name: message.sender_name || message.senderName,
        message: message.message,
        message_type: message.message_type || message.messageType,
        created_at: message.created_at || message.createdAt,
        is_read: message.is_read !== undefined ? message.is_read : message.isRead
      };
      
      // Si es de la conversación actual y NO es del admin actual (evitar duplicados)
      if (selectedConversation && normalizedMessage.conversation_id === selectedConversation.conversation_id) {
        // Solo agregar si NO es un mensaje del admin (ya se agregó localmente)
        if (normalizedMessage.sender_type !== 'admin') {
          setMessages(prev => [...prev, normalizedMessage]);
          // Marcar como leído inmediatamente si el admin está viendo esta conversación
          markMessagesAsRead(normalizedMessage.conversation_id);
        }
      }
      
      // Actualizar lista de conversaciones (esto actualizará el conteo de no leídos)
      loadConversations();
    });

    // Conversación unida exitosamente
    chatSocketService.on('conversation:joined', (data: any) => {
      console.log('✅ Unido a conversación:', data);
      setMessages(data.messages || []);
    });

    // Conversación cerrada
    chatSocketService.on('conversation:closed', (data: any) => {
      console.log('🔒 Conversación cerrada:', data);
      loadConversations();
      loadStats();
      if (selectedConversation && selectedConversation.conversation_id === data.conversationId) {
        setSelectedConversation(null);
        setMessages([]);
      }
    });

    // Error del chat
    chatSocketService.on('chat:error', (error: any) => {
      console.error('❌ Error del chat:', error);
      setConnectionError(error.message);
    });
  };

  const loadConversations = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
      const response = await fetch(`${apiUrl}/chat/conversations/active`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConversations(data);
        
        // Calcular total de mensajes no leídos
        const totalUnread = data.reduce((sum: number, conv: Conversation) => 
          sum + (conv.unread_client_messages || 0), 0
        );
        setTotalUnreadMessages(totalUnread);
      } else {
        console.error('Error cargando conversaciones:', response.status);
      }
    } catch (error) {
      console.error('Error cargando conversaciones:', error);
    }
  };

  const loadStats = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
      const response = await fetch(`${apiUrl}/chat/admin/statistics`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  };

  const joinConversation = async (conversation: Conversation) => {
    if (!isConnected || !chatSocketService.isSocketConnected()) {
      setConnectionError('No conectado al servidor');
      return;
    }

    const conversationId = conversation.conversation_id || conversation.id;
    if (!conversationId) {
      setConnectionError('ID de conversación inválido');
      console.error('Conversación sin ID válido:', conversation);
      return;
    }

    setSelectedConversation(conversation);
    setMessages([]);
    
    try {
      // Unirse a la conversación via Socket.io
      chatSocketService.joinConversationAsAdmin(conversationId);
      
      // Marcar mensajes como leídos por el admin
      await markMessagesAsRead(conversationId);
      
      // Recargar conversaciones para actualizar el contador de mensajes no leídos
      loadConversations();
    } catch (error: any) {
      console.error('Error uniéndose a la conversación:', error);
      setConnectionError(error.message);
    }
  };

  const markMessagesAsRead = async (conversationId: number) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
      await fetch(`${apiUrl}/chat/conversations/${conversationId}/mark-read`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    } catch (error) {
      console.error('Error marcando mensajes como leídos:', error);
    }
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedConversation || !isConnected) return;

    const conversationId = selectedConversation.conversation_id || selectedConversation.id;
    if (!conversationId) {
      setConnectionError('ID de conversación inválido para enviar mensaje');
      return;
    }

    try {
      // Agregar mensaje propio inmediatamente (optimistic update)
      const adminMessage: Message = {
        id: Date.now(),
        conversation_id: conversationId,
        sender_type: 'admin',
        sender_name: `${user?.nombre} ${user?.apellido}`,
        message: newMessage.trim(),
        message_type: 'text',
        created_at: new Date().toISOString(),
        is_read: true
      };

      setMessages(prev => [...prev, adminMessage]);
      setNewMessage('');
      
      // Enviar al servidor
      chatSocketService.sendMessage(
        conversationId, 
        adminMessage.message, 
        'text'
      );
    } catch (error: any) {
      console.error('Error enviando mensaje:', error);
      setConnectionError(error.message);
    }
  };

  const closeConversation = () => {
    if (!selectedConversation || !isConnected) return;

    const conversationId = selectedConversation.conversation_id || selectedConversation.id;
    if (!conversationId) {
      setConnectionError('ID de conversación inválido para cerrar');
      return;
    }

    try {
      chatSocketService.closeConversationAsAdmin(
        conversationId,
        adminNotes.trim()
      );

      setCloseDialogOpen(false);
      setAdminNotes('');
    } catch (error: any) {
      console.error('Error cerrando conversación:', error);
      setConnectionError(error.message);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'error';
      case 'high': return 'warning';
      case 'normal': return 'primary';
      case 'low': return 'default';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'warning';
      case 'active': return 'success';
      case 'closed': return 'default';
      default: return 'default';
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Renderizado de componentes
  const renderConversationsList = () => (
    <ConversationsList>
      <Box sx={{ 
        p: 3, 
        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
        color: 'white',
        boxShadow: '0 4px 12px rgba(14, 165, 233, 0.2)',
        position: 'relative',
        overflow: 'hidden',
        '&::after': {
          content: '""',
          position: 'absolute',
          top: '-50%',
          right: '-20%',
          width: '200px',
          height: '200px',
          background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)',
          borderRadius: '50%'
        }
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5, position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <ChatIcon sx={{ fontSize: 28 }} />
            <Typography variant="h5" fontWeight="700">
              Conversaciones
            </Typography>
          </Box>
          {totalUnreadMessages > 0 && (
            <Chip 
              label={`${totalUnreadMessages} nuevas`}
              size="small"
              sx={{ 
                backgroundColor: 'rgba(255, 59, 48, 0.9)',
                color: 'white',
                fontWeight: '700',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 2px 8px rgba(255, 59, 48, 0.3)',
                fontSize: '0.75rem'
              }}
            />
          )}
        </Box>
        <Button
          fullWidth
          size="medium"
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={loadConversations}
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            color: 'white',
            backdropFilter: 'blur(10px)',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
              transform: 'translateY(-1px)',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
            },
            borderRadius: '12px',
            textTransform: 'none',
            fontWeight: '600',
            py: 1.2,
            position: 'relative',
            zIndex: 1,
            transition: 'all 0.2s ease'
          }}
        >
          Actualizar Conversaciones
        </Button>
      </Box>

      <List sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {conversations.map((conv, index) => (
          <ListItem
            key={`conversation-${conv.conversation_id || conv.id || index}`}
            onClick={() => joinConversation(conv)}
            sx={{
              borderRadius: '16px',
              mb: 1.5,
              cursor: 'pointer',
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              backgroundColor: selectedConversation?.conversation_id === conv.conversation_id 
                ? 'rgba(14, 165, 233, 0.08)' 
                : 'white',
              border: selectedConversation?.conversation_id === conv.conversation_id
                ? '2px solid #0ea5e9'
                : '1px solid rgba(0, 0, 0, 0.06)',
              boxShadow: selectedConversation?.conversation_id === conv.conversation_id
                ? '0 4px 16px rgba(14, 165, 233, 0.2), 0 0 0 1px rgba(14, 165, 233, 0.1)'
                : '0 1px 3px rgba(0, 0, 0, 0.05)',
              p: 2,
              '&:hover': {
                backgroundColor: selectedConversation?.conversation_id === conv.conversation_id
                  ? 'rgba(14, 165, 233, 0.12)'
                  : 'rgba(14, 165, 233, 0.04)',
                transform: 'translateX(4px)',
                boxShadow: selectedConversation?.conversation_id === conv.conversation_id
                  ? '0 6px 20px rgba(14, 165, 233, 0.25), 0 0 0 1px rgba(14, 165, 233, 0.15)'
                  : '0 4px 12px rgba(14, 165, 233, 0.12)',
                borderColor: selectedConversation?.conversation_id === conv.conversation_id
                  ? '#0ea5e9'
                  : 'rgba(14, 165, 233, 0.2)'
              }
            }}
          >
            <ListItemAvatar>
              <Badge
                badgeContent={conv.unread_client_messages}
                color="error"
                invisible={conv.unread_client_messages === 0}
                showZero={false}
                sx={{
                  '& .MuiBadge-badge': {
                    fontSize: '0.7rem',
                    fontWeight: '700',
                    minWidth: '20px',
                    height: '20px',
                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4)'
                  }
                }}
              >
                <Avatar
                  src={(() => {
                    const img = (conv as any).client_image;
                    if (!img || img === 'null') return undefined;
                    const imgStr = typeof img === 'string' ? img : (img.data ? Buffer.from(img.data).toString('base64') : String(img));
                    return imgStr.startsWith('data:image') ? imgStr : `data:image/jpeg;base64,${imgStr}`;
                  })()}
                  sx={{
                    width: 50,
                    height: 50,
                    border: '3px solid white',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  {!(conv as any).client_image || (conv as any).client_image === 'null' ? <PersonIcon /> : null}
                </Avatar>
              </Badge>
            </ListItemAvatar>
            
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <Typography variant="subtitle1" noWrap component="span" fontWeight="600">
                    {`${conv.client_name} ${conv.client_lastname}`}
                  </Typography>
                  <Chip
                    size="small"
                    label={conv.priority}
                    color={getPriorityColor(conv.priority) as any}
                    sx={{ 
                      fontWeight: '600',
                      fontSize: '0.7rem',
                      height: '22px'
                    }}
                  />
                </Box>
              }
              secondary={
                <Box component="div">
                  <Typography variant="body2" color="text.secondary" noWrap component="div" sx={{ mb: 0.5 }}>
                    {conv.subject || conv.category}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      size="small"
                      label={conv.status}
                      color={getStatusColor(conv.status) as any}
                      variant="outlined"
                      sx={{ 
                        fontSize: '0.7rem',
                        height: '20px',
                        fontWeight: '500'
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" component="span" sx={{ fontWeight: '500' }}>
                      {formatTime(conv.updated_at)}
                    </Typography>
                  </Box>
                </Box>
              }
              primaryTypographyProps={{ component: 'div' }}
              secondaryTypographyProps={{ component: 'div' }}
            />
          </ListItem>
        ))}
        
        {conversations.length === 0 && (
          <Box 
            sx={{ 
              textAlign: 'center', 
              py: 10,
              px: 4
            }}
          >
            <Box sx={{
              display: 'inline-flex',
              p: 3,
              borderRadius: '50%',
              backgroundColor: 'rgba(14, 165, 233, 0.1)',
              mb: 3
            }}>
              <ChatIcon sx={{ fontSize: 56, color: '#0ea5e9' }} />
            </Box>
            <Typography variant="h6" color="text.primary" gutterBottom fontWeight="700" sx={{ mb: 1 }}>
              No hay conversaciones activas
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: '280px', mx: 'auto', lineHeight: 1.6 }}>
              Las nuevas conversaciones de clientes aparecerán aquí automáticamente
            </Typography>
          </Box>
        )}
      </List>
    </ConversationsList>
  );

  const renderMessages = () => {
    return messages.map((message) => (
      <MessageBubble key={`message-${message.id}-${message.conversation_id}`} isown={message.sender_type === 'admin' ? 'true' : 'false'}>
        <MessageContent
          isown={message.sender_type === 'admin' ? 'true' : 'false'}
          issystem={message.sender_type === 'system' ? 'true' : 'false'}
          elevation={message.sender_type === 'admin' || message.sender_type === 'system' ? 0 : 1}
        >
          {message.sender_type !== 'admin' && message.sender_type !== 'system' && (
            <Box sx={{ 
              opacity: 0.7, 
              mb: 1, 
              display: 'flex', 
              alignItems: 'center',
              gap: 0.5
            }}>
              <PersonIcon sx={{ fontSize: 14 }} />
              <Typography variant="caption" component="span" fontWeight="600">
                {message.sender_name}
              </Typography>
            </Box>
          )}
          {message.sender_type === 'system' && (
            <Box sx={{ 
              mb: 1, 
              display: 'flex', 
              alignItems: 'center',
              gap: 0.5,
              opacity: 0.95
            }}>
              <BotIcon sx={{ fontSize: 14 }} />
              <Typography variant="caption" component="span" fontWeight="700">
                Sistema Automático
              </Typography>
            </Box>
          )}
          <Typography 
            variant="body1" 
            component="div" 
            sx={{ 
              lineHeight: 1.6,
              fontSize: '0.95rem'
            }}
          >
            {message.message}
          </Typography>
          <Typography 
            variant="caption" 
            component="div" 
            sx={{ 
              opacity: message.sender_type === 'admin' || message.sender_type === 'system' ? 0.8 : 0.6, 
              mt: 0.5,
              fontSize: '0.7rem',
              fontWeight: '500'
            }}
          >
            {formatTime(message.created_at)}
          </Typography>
        </MessageContent>
      </MessageBubble>
    ));
  };

  const renderChatArea = () => {
    if (!selectedConversation) {
      return (
        <ChatArea>
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 3,
              position: 'relative',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: '20%',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '300px',
                height: '300px',
                background: 'radial-gradient(circle, rgba(14, 165, 233, 0.1) 0%, transparent 70%)',
                borderRadius: '50%',
                animation: 'pulse 3s ease-in-out infinite'
              },
              '@keyframes pulse': {
                '0%, 100%': {
                  transform: 'translateX(-50%) scale(1)',
                  opacity: 0.5
                },
                '50%': {
                  transform: 'translateX(-50%) scale(1.1)',
                  opacity: 0.8
                }
              }
            }}
          >
            <Box sx={{ 
              position: 'relative',
              zIndex: 1,
              background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
              borderRadius: '50%',
              p: 4,
              boxShadow: '0 8px 32px rgba(14, 165, 233, 0.3)'
            }}>
              <ChatIcon sx={{ fontSize: 80, color: 'white' }} />
            </Box>
            <Box sx={{ textAlign: 'center', zIndex: 1, maxWidth: '400px' }}>
              <Typography variant="h4" fontWeight="700" gutterBottom sx={{ 
                background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 2
              }}>
                Selecciona una conversación
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                Elige una conversación de la lista para comenzar a chatear con el cliente y resolver sus consultas
              </Typography>
            </Box>
          </Box>
        </ChatArea>
      );
    }

    return (
      <ChatArea>
        {/* Header del chat */}
        <Box sx={{ 
          p: 3, 
          background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
          color: 'white',
          boxShadow: '0 4px 20px rgba(14, 165, 233, 0.3)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            right: 0,
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
            borderRadius: '50%',
            transform: 'translate(30%, -30%)'
          }
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
              <Avatar
                src={(() => {
                  const img = (selectedConversation as any).client_image;
                  if (!img || img === 'null') return undefined;
                  const imgStr = typeof img === 'string' ? img : (img.data ? Buffer.from(img.data).toString('base64') : String(img));
                  return imgStr.startsWith('data:image') ? imgStr : `data:image/jpeg;base64,${imgStr}`;
                })()}
                sx={{
                  width: 56,
                  height: 56,
                  border: '3px solid rgba(255, 255, 255, 0.3)',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
                }}
              >
                {!(selectedConversation as any).client_image || (selectedConversation as any).client_image === 'null' ? <PersonIcon sx={{ fontSize: 32 }} /> : null}
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight="700" sx={{ mb: 0.5 }}>
                  {`${selectedConversation.client_name} ${selectedConversation.client_lastname}`}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <PersonIcon sx={{ fontSize: 16 }} />
                  {selectedConversation.client_email}
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Chip
                size="medium"
                label={selectedConversation.priority.toUpperCase()}
                color={getPriorityColor(selectedConversation.priority) as any}
                sx={{ 
                  fontWeight: '700',
                  fontSize: '0.75rem',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
                }}
              />
              <Button
                variant="contained"
                size="medium"
                onClick={() => setCloseDialogOpen(true)}
                startIcon={<CloseIcon />}
                sx={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  backdropFilter: 'blur(10px)',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  },
                  borderRadius: '12px',
                  textTransform: 'none',
                  fontWeight: '600',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                }}
              >
                Cerrar Chat
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Mensajes */}
        <MessagesContainer>
          {renderMessages()}
          <div ref={messagesEndRef} />
        </MessagesContainer>

        {/* Input para enviar mensajes */}
        <InputContainer>
          <TextField
            ref={inputRef}
            fullWidth
            size="medium"
            placeholder={
              !selectedConversation 
                ? "Selecciona una conversación para enviar mensajes" 
                : !isConnected 
                  ? "Conectando al chat..."
                  : "Escribe tu respuesta..."
            }
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={!isConnected || !selectedConversation}
            multiline
            maxRows={3}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '16px',
                backgroundColor: 'white',
                transition: 'all 0.3s ease',
                '& fieldset': {
                  borderColor: 'rgba(14, 165, 233, 0.2)',
                  borderWidth: '2px'
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(14, 165, 233, 0.4)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#0ea5e9',
                  boxShadow: '0 0 0 3px rgba(14, 165, 233, 0.1)'
                }
              }
            }}
          />
          <IconButton
            onClick={sendMessage}
            disabled={!newMessage.trim() || !isConnected || !selectedConversation}
            sx={{
              background: !newMessage.trim() 
                ? 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)'
                : 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
              color: 'white',
              width: 56,
              height: 56,
              borderRadius: '16px',
              transition: 'all 0.3s ease',
              boxShadow: !newMessage.trim() 
                ? 'none'
                : '0 4px 12px rgba(14, 165, 233, 0.4)',
              '&:hover': {
                background: !newMessage.trim()
                  ? 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)'
                  : 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                transform: !newMessage.trim() ? 'none' : 'translateY(-2px)',
                boxShadow: !newMessage.trim()
                  ? 'none'
                  : '0 6px 20px rgba(14, 165, 233, 0.5)'
              },
              '&:disabled': {
                color: 'white',
                opacity: 0.5
              }
            }}
          >
            <SendIcon />
          </IconButton>
        </InputContainer>
      </ChatArea>
    );
  };

  // Función simplificada para cerrar el componente

  // Verificar permisos
  if (!user || user.rol !== 'admin') {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          Solo los administradores pueden acceder al panel de chat.
        </Alert>
      </Box>
    );
  }

  return (
    <MainContainer>
      {/* Header */}
      <AppBar 
        position="static" 
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 50%, #0369a1 100%)',
          boxShadow: '0 4px 20px rgba(14, 165, 233, 0.3)'
        }}
      >
        <Toolbar sx={{ py: 1 }}>
          <IconButton
            onClick={() => router.push('/panel-admin')}
            sx={{
              color: 'white',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              mr: 2,
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.25)',
                transform: 'translateX(-2px)'
              },
              transition: 'all 0.2s ease'
            }}
          >
            <ArrowBackIcon />
          </IconButton>

          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1.5,
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            borderRadius: '12px',
            px: 2,
            py: 1,
            backdropFilter: 'blur(10px)'
          }}>
            <AdminIcon sx={{ fontSize: 28 }} />
            <Typography variant="h5" fontWeight="700">
              Panel de Chat
            </Typography>
          </Box>
          
          <Box sx={{ flexGrow: 1 }} />
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip
              icon={isConnected ? <CheckIcon /> : <CloseIcon />}
              label={isConnected ? 'Conectado' : 'Desconectado'}
              color={isConnected ? 'success' : 'error'}
              size="medium"
              sx={{ 
                fontWeight: '600',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
              }}
            />
            {totalUnreadMessages > 0 && (
              <Badge 
                badgeContent={totalUnreadMessages} 
                color="error"
                sx={{
                  '& .MuiBadge-badge': {
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4)'
                  }
                }}
              >
                <ChatIcon sx={{ fontSize: 28 }} />
              </Badge>
            )}
            <Box sx={{
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              px: 2,
              py: 1,
              backdropFilter: 'blur(10px)'
            }}>
              <Typography variant="body1" fontWeight="600">
                {user.nombre} {user.apellido}
              </Typography>
            </Box>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Error de conexión */}
      {connectionError && (
        <Alert
          severity="error"
          action={
            <Button size="small" onClick={initializeAdminChat}>
              Reconectar
            </Button>
          }
        >
          {connectionError}
        </Alert>
      )}

      {/* Tabs */}
      <Box sx={{ 
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(10px)',
        borderBottom: '2px solid rgba(14, 165, 233, 0.1)'
      }}>
        <Tabs 
          value={currentTab} 
          onChange={(e, newValue) => setCurrentTab(newValue)}
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: '600',
              fontSize: '1rem',
              minHeight: '60px',
              px: 3,
              '&.Mui-selected': {
                color: '#0ea5e9'
              }
            },
            '& .MuiTabs-indicator': {
              height: '3px',
              borderRadius: '3px 3px 0 0',
              background: 'linear-gradient(90deg, #0ea5e9 0%, #0284c7 100%)',
              boxShadow: '0 -2px 8px rgba(14, 165, 233, 0.4)'
            }
          }}
        >
          <Tab label="Conversaciones" icon={<ChatIcon />} iconPosition="start" />
          <Tab label="Estadísticas" icon={<AnalyticsIcon />} iconPosition="start" />
        </Tabs>
      </Box>

      {/* Contenido */}
      {currentTab === 0 && (
        <ContentContainer>
          {renderConversationsList()}
          {renderChatArea()}
        </ContentContainer>
      )}

      {currentTab === 1 && <ChatStatistics onRefresh={loadStats} />}

      {/* Dialog para cerrar conversación */}
      <Dialog 
        open={closeDialogOpen} 
        onClose={() => setCloseDialogOpen(false)} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            boxShadow: '0 8px 32px rgba(14, 165, 233, 0.2)'
          }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
          color: 'white',
          fontWeight: '700',
          fontSize: '1.5rem',
          py: 2.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5
        }}>
          <CloseIcon sx={{ fontSize: 28 }} />
          Cerrar Conversación
        </DialogTitle>
        <DialogContent sx={{ mt: 3 }}>
          <Typography variant="body1" sx={{ mb: 3, color: 'text.secondary' }}>
            ¿Estás seguro de que quieres cerrar esta conversación con{' '}
            <strong style={{ color: '#0ea5e9' }}>
              {selectedConversation && `${selectedConversation.client_name} ${selectedConversation.client_lastname}`}
            </strong>
            ?
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Notas del administrador (opcional)"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Agrega notas sobre la resolución del caso..."
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                '&.Mui-focused fieldset': {
                  borderColor: '#0ea5e9',
                  borderWidth: '2px'
                }
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button 
            onClick={() => setCloseDialogOpen(false)}
            sx={{
              borderRadius: '12px',
              textTransform: 'none',
              fontWeight: '600',
              px: 3,
              color: 'text.secondary'
            }}
          >
            Cancelar
          </Button>
          <Button 
            onClick={closeConversation} 
            variant="contained"
            sx={{
              borderRadius: '12px',
              textTransform: 'none',
              fontWeight: '600',
              px: 4,
              background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                boxShadow: '0 6px 20px rgba(14, 165, 233, 0.5)'
              }
            }}
          >
            Cerrar Conversación
          </Button>
        </DialogActions>
      </Dialog>
    </MainContainer>
  );
};

export default AdminChatPanel;