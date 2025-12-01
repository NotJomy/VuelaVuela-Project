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
  SmartToy as BotIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { useAuth } from '../../../src/contexts/AuthContext';
import chatSocketService from '../../../src/services/chatSocketService';
import { ChatStatistics } from '../../../src/components';

// Styled components
const MainContainer = styled(Box)(({ theme }) => ({
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: theme.palette.grey[50]
}));

const ContentContainer = styled(Box)(({ theme }) => ({
  flex: 1,
  display: 'flex',
  overflow: 'hidden'
}));

const ConversationsList = styled(Paper)(({ theme }) => ({
  width: 350,
  display: 'flex',
  flexDirection: 'column',
  borderRight: `1px solid ${theme.palette.divider}`,
  borderRadius: 0
}));

const ChatArea = styled(Paper)(({ theme }) => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  borderRadius: 0
}));

const MessagesContainer = styled(Box)(({ theme }) => ({
  flex: 1,
  overflowY: 'auto',
  padding: theme.spacing(1),
  backgroundColor: '#f5f5f5'
}));

const MessageBubble = styled(Box)<{ isown?: string }>(({ theme, isown }) => ({
  display: 'flex',
  justifyContent: isown === 'true' ? 'flex-end' : 'flex-start',
  marginBottom: theme.spacing(1)
}));

const MessageContent = styled(Paper)<{ isown?: string; issystem?: string }>(({ theme, isown, issystem }) => ({
  padding: theme.spacing(1, 2),
  maxWidth: '80%',
  backgroundColor: issystem === 'true'
    ? theme.palette.info.light
    : isown === 'true'
      ? theme.palette.primary.main
      : theme.palette.grey[100],
  color: issystem === 'true' || isown === 'true' ? theme.palette.primary.contrastText : theme.palette.text.primary,
  borderRadius: isown === 'true' ? '20px 20px 4px 20px' : '20px 20px 20px 4px'
}));

const InputContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1),
  display: 'flex',
  gap: theme.spacing(1),
  borderTop: `1px solid ${theme.palette.divider}`
}));

const StatsCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column'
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
        }
      }
      
      // Actualizar lista de conversaciones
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

  const joinConversation = (conversation: Conversation) => {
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
    } catch (error: any) {
      console.error('Error uniéndose a la conversación:', error);
      setConnectionError(error.message);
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
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom>
          Conversaciones
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadConversations}
          >
            Actualizar
          </Button>
        </Box>
      </Box>

      <List sx={{ flex: 1, overflow: 'auto' }}>
        {conversations.map((conv, index) => (
          <ListItem
            key={`conversation-${conv.conversation_id || conv.id || index}`}
            onClick={() => joinConversation(conv)}
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              cursor: 'pointer',
              backgroundColor: selectedConversation?.conversation_id === conv.conversation_id 
                ? 'primary.light' 
                : 'transparent',
              color: selectedConversation?.conversation_id === conv.conversation_id 
                ? 'primary.contrastText' 
                : 'inherit',
              '&:hover': {
                backgroundColor: 'action.hover'
              }
            }}
          >
            <ListItemAvatar>
              <Badge
                badgeContent={conv.unread_client_messages}
                color="error"
                invisible={conv.unread_client_messages === 0}
              >
                <Avatar>
                  <PersonIcon />
                </Avatar>
              </Badge>
            </ListItemAvatar>
            
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="subtitle2" noWrap component="span">
                    {`${conv.client_name} ${conv.client_lastname}`}
                  </Typography>
                  <Chip
                    size="small"
                    label={conv.priority}
                    color={getPriorityColor(conv.priority) as any}
                  />
                </Box>
              }
              secondary={
                <Box component="div">
                  <Typography variant="body2" color="text.secondary" noWrap component="div">
                    {conv.subject || conv.category}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <Chip
                      size="small"
                      label={conv.status}
                      color={getStatusColor(conv.status) as any}
                      variant="outlined"
                    />
                    <Typography variant="caption" color="text.secondary" component="span">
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
          <ListItem key="no-conversations">
            <ListItemText
              primary="No hay conversaciones activas"
              secondary="Las nuevas conversaciones aparecerán aquí"
            />
          </ListItem>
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
          elevation={1}
        >
          {message.sender_type !== 'admin' && message.sender_type !== 'system' && (
            <Box sx={{ opacity: 0.8, mb: 0.5, display: 'flex', alignItems: 'center' }}>
              <PersonIcon sx={{ fontSize: 12, mr: 0.5 }} />
              <Typography variant="caption" component="span">
                {message.sender_name}
              </Typography>
            </Box>
          )}
          {message.sender_type === 'system' && (
            <Box sx={{ opacity: 0.8, mb: 0.5, display: 'flex', alignItems: 'center' }}>
              <BotIcon sx={{ fontSize: 12, mr: 0.5 }} />
              <Typography variant="caption" component="span">
                Sistema
              </Typography>
            </Box>
          )}
          <Typography variant="body2" component="div" sx={{ mb: 0.5 }}>
            {message.message}
          </Typography>
          <Typography variant="caption" component="div" sx={{ opacity: 0.6, mt: 0.5 }}>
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
              gap: 2
            }}
          >
            <ChatIcon sx={{ fontSize: 64, color: 'text.secondary' }} />
            <Typography variant="h6" color="text.secondary">
              Selecciona una conversación
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              Elige una conversación de la lista para comenzar a chatear con el cliente
            </Typography>
          </Box>
        </ChatArea>
      );
    }

    return (
      <ChatArea>
        {/* Header del chat */}
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', bgcolor: 'primary.main' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar>
                <PersonIcon />
              </Avatar>
              <Box>
                <Typography variant="h6" color="primary.contrastText">
                  {`${selectedConversation.client_name} ${selectedConversation.client_lastname}`}
                </Typography>
                <Typography variant="body2" color="primary.contrastText" sx={{ opacity: 0.8 }}>
                  {selectedConversation.client_email}
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Chip
                size="small"
                label={selectedConversation.priority}
                color={getPriorityColor(selectedConversation.priority) as any}
              />
              <Button
                variant="outlined"
                size="small"
                color="inherit"
                onClick={() => setCloseDialogOpen(true)}
                startIcon={<CloseIcon />}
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
            size="small"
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
          />
          <IconButton
            color="primary"
            onClick={sendMessage}
            disabled={!newMessage.trim() || !isConnected || !selectedConversation}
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
      <AppBar position="static" elevation={1}>
        <Toolbar>
          <AdminIcon sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Panel de Chat - Administración
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip
              icon={isConnected ? <CheckIcon /> : <CloseIcon />}
              label={isConnected ? 'Conectado' : 'Desconectado'}
              color={isConnected ? 'success' : 'error'}
              size="small"
            />
            <Typography variant="body2">
              {user.nombre} {user.apellido}
            </Typography>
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
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={currentTab} onChange={(e, newValue) => setCurrentTab(newValue)}>
          <Tab label="Conversaciones" />
          <Tab label="Estadísticas" />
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
      <Dialog open={closeDialogOpen} onClose={() => setCloseDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Cerrar Conversación</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            ¿Estás seguro de que quieres cerrar esta conversación con{' '}
            <strong>
              {selectedConversation && `${selectedConversation.client_name} ${selectedConversation.client_lastname}`}
            </strong>
            ?
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Notas del administrador (opcional)"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Agrega notas sobre la resolución del caso..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCloseDialogOpen(false)}>Cancelar</Button>
          <Button onClick={closeConversation} variant="contained" color="primary">
            Cerrar Conversación
          </Button>
        </DialogActions>
      </Dialog>
    </MainContainer>
  );
};

export default AdminChatPanel;