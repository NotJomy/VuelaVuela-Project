// Servicio de Socket.io para el sistema de chat
import { io, Socket } from 'socket.io-client';

class ChatSocketService {
  private socket: Socket | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private eventListeners: { [key: string]: Function[] } = {};

  constructor() {
    this.socket = null;
  }

  // Conectar al servidor Socket.io
  connect(token: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      if (this.isConnected && this.socket) {
        console.log('🔌 Ya conectado al chat');
        resolve(true);
        return;
      }

      console.log('🔌 Conectando al servidor de chat...');
      console.log('🔑 Token a enviar:', token ? `${token.substring(0, 20)}...` : 'NO TOKEN');

      // Socket.IO connects to server root, not /api endpoint
      const socketUrl = process.env.NEXT_PUBLIC_API_URL 
        ? process.env.NEXT_PUBLIC_API_URL.replace('/api', '') 
        : (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
            ? 'https://vuelavuela-project.onrender.com' 
            : 'http://localhost:4000');
      
      console.log('🔌 Conectando Socket.IO a:', socketUrl);
      
      this.socket = io(socketUrl, {
        auth: {
          token
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: 2000,
        reconnectionDelayMax: 10000,
        forceNew: false,
        autoConnect: true
      });

      // Evento de conexión exitosa
      this.socket.on('connect', () => {
        console.log('✅ Conectado al servidor de chat:', this.socket?.id);
        this.isConnected = true;
        this.reconnectAttempts = 0;
        resolve(true);
      });

      // Evento de error de conexión
      this.socket.on('connect_error', (error: any) => {
        console.error('❌ Error conectando al chat:', error.message || 'Error desconocido');
        console.error('❌ Detalles completos del error:', JSON.stringify(error, null, 2));
        console.error('❌ Tipo de error:', error.type || 'Tipo no especificado');
        console.error('❌ Descripción:', error.description || 'Descripción no disponible');
        console.error('❌ Context:', error.context || 'Sin contexto');
        console.error('❌ Data:', error.data || 'Sin datos adicionales');
        this.isConnected = false;
        this.reconnectAttempts++;
        
        if (this.reconnectAttempts <= this.maxReconnectAttempts) {
          console.log(`🔄 Reintentando conexión (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
          // No hacer setTimeout aquí, dejar que Socket.io maneje la reconexión automática
        } else {
          console.error(`❌ Se alcanzó el máximo de intentos de reconexión (${this.maxReconnectAttempts})`);
          reject(new Error(`No se pudo conectar al chat después de ${this.maxReconnectAttempts} intentos: ${error.message || 'Error desconocido'}`));
        }
      });

      // Evento de desconexión
      this.socket.on('disconnect', (reason: string) => {
        console.log('🔌 Desconectado del chat:', reason);
        this.isConnected = false;
        
        if (reason === 'io server disconnect') {
          // El servidor desconectó el socket, reconectar manualmente
          this.connect(token);
        }
      });

      // Configurar listeners automáticos
      this.setupAutomaticListeners();
    });
  }

  // Desconectar del servidor
  disconnect() {
    if (this.socket) {
      console.log('🔌 Desconectando del chat...');
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.eventListeners = {};
    }
  }

  // Verificar si está conectado
  isSocketConnected(): boolean {
    return this.isConnected && !!this.socket && this.socket.connected;
  }

  // Configurar listeners automáticos
  private setupAutomaticListeners() {
    if (!this.socket) return;

    // Manejar errores del servidor
    this.socket.on('error', (error: any) => {
      console.error('❌ Error del servidor de chat:', error);
      this.emit('chat:error', error);
    });

    // Manejar mensajes recibidos
    this.socket.on('message:received', (data: any) => {
      console.log('📨 Mensaje recibido:', data);
      this.emit('message:received', data);
    });

    // Manejar cuando un admin se une
    this.socket.on('admin:joined', (data: any) => {
      console.log('👨‍💼 Admin se unió:', data);
      this.emit('admin:joined', data);
    });

    // Manejar cuando se crea una conversación
    this.socket.on('conversation:created', (data: any) => {
      console.log('💬 Conversación creada:', data);
      this.emit('conversation:created', data);
    });

    // Manejar cuando se une a una conversación
    this.socket.on('conversation:joined', (data: any) => {
      console.log('💬 Unido a conversación:', data);
      this.emit('conversation:joined', data);
    });

    // Manejar cuando se cierra una conversación
    this.socket.on('conversation:closed', (data: any) => {
      console.log('💬 Conversación cerrada:', data);
      this.emit('conversation:closed', data);
    });

    // Manejar respuestas automáticas
    this.socket.on('automated_responses:list', (data: any) => {
      console.log('🤖 Respuestas automáticas recibidas:', data);
      this.emit('automated_responses:list', data);
    });

    // Manejar confirmación de mensaje enviado
    this.socket.on('message:sent', (data: any) => {
      console.log('✅ Mensaje enviado confirmado:', data);
      this.emit('message:sent', data);
    });

    // Manejar mensajes leídos
    this.socket.on('messages:read', (data: any) => {
      console.log('👁️ Mensajes marcados como leídos:', data);
      this.emit('messages:read', data);
    });
  }

  // Emitir evento a los listeners locales
  private emit(event: string, data: any) {
    if (this.eventListeners[event]) {
      this.eventListeners[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error en listener de evento ${event}:`, error);
        }
      });
    }
  }

  // Agregar listener de evento
  on(event: string, callback: Function) {
    if (!this.eventListeners[event]) {
      this.eventListeners[event] = [];
    }
    this.eventListeners[event].push(callback);
  }

  // Remover listener de evento
  off(event: string, callback?: Function) {
    if (!this.eventListeners[event]) return;
    
    if (callback) {
      this.eventListeners[event] = this.eventListeners[event].filter(cb => cb !== callback);
    } else {
      delete this.eventListeners[event];
    }
  }

  // ========================================================================
  // MÉTODOS DEL CHAT
  // ========================================================================

  // Iniciar una nueva conversación
  startConversation(data: { category?: string; subject?: string; priority?: string }) {
    if (!this.isSocketConnected() || !this.socket) {
      throw new Error('No conectado al servidor de chat');
    }

    console.log('💬 Iniciando conversación:', data);
    this.socket.emit('client:start_conversation', data);
  }

  // Enviar mensaje
  sendMessage(conversationId: number, message: string, messageType: string = 'text') {
    if (!this.isSocketConnected() || !this.socket) {
      throw new Error('No conectado al servidor de chat');
    }

    console.log('📤 Enviando mensaje:', { conversationId, message, messageType });
    this.socket.emit('message:send', {
      conversationId,
      message,
      messageType
    });
  }

  // Marcar mensajes como leídos
  markMessagesAsRead(conversationId: number, messageIds: number[]) {
    if (!this.isSocketConnected() || !this.socket) {
      throw new Error('No conectado al servidor de chat');
    }

    console.log('👁️ Marcando mensajes como leídos:', { conversationId, messageIds });
    this.socket.emit('message:mark_read', {
      conversationId,
      messageIds
    });
  }

  // Solicitar respuestas automáticas
  requestAutomatedResponses() {
    if (!this.isSocketConnected() || !this.socket) {
      throw new Error('No conectado al servidor de chat');
    }

    console.log('🤖 Solicitando respuestas automáticas...');
    this.socket.emit('client:get_automated_responses');
  }

  // Enviar respuesta automática
  sendAutomatedResponse(responseId: number) {
    if (!this.isSocketConnected() || !this.socket) {
      throw new Error('No conectado al servidor de chat');
    }

    console.log('🤖 Enviando respuesta automática:', responseId);
    this.socket.emit('client:send_automated_response', { responseId });
  }

  // === MÉTODOS PARA ADMINISTRADORES ===

  // Unirse a una conversación como administrador
  joinConversationAsAdmin(conversationId: number) {
    if (!this.isSocketConnected() || !this.socket) {
      throw new Error('No conectado al servidor de chat');
    }

    console.log('👨‍💼 Admin uniéndose a conversación:', conversationId);
    this.socket.emit('admin:join_conversation', { conversationId });
  }

  // Cerrar conversación como administrador
  closeConversationAsAdmin(conversationId: number, adminNotes?: string) {
    if (!this.isSocketConnected() || !this.socket) {
      throw new Error('No conectado al servidor de chat');
    }

    console.log('🔒 Admin cerrando conversación:', { conversationId, adminNotes });
    this.socket.emit('admin:close_conversation', { 
      conversationId, 
      adminNotes: adminNotes || '' 
    });
  }

  // Obtener estado de la conexión
  getConnectionStatus() {
    return {
      connected: this.isConnected,
      socketId: this.socket?.id || null,
      reconnectAttempts: this.reconnectAttempts
    };
  }
}

// Exportar instancia única del servicio
export const chatSocketService = new ChatSocketService();
export default chatSocketService;