import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import routes from "./routes/index.js";
import cors from "cors";
import { runAsientosMigrations } from "./utils/asientosMigrations.js";
import { setupSocketHandlers } from "./sockets/chatSocket.js";
import { inicializarCronJobs } from "./utils/cronJobs.js";
import { getPoolStats, logPoolStats } from "./database.js";

dotenv.config();
const app = express();
const server = createServer(app);

// Configurar Socket.io con CORS
const io = new Server(server, {
  cors: {
    origin: [
      'http://localhost:3000', 
      'http://localhost:4000', 
      'http://192.168.56.1:3000',
      'https://vuela-vuela-project.vercel.app',
      /\.vercel\.app$/, // Permite cualquier dominio de Vercel
      'https://vuelavuela-project.onrender.com'
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// CORS configuration - debe ir antes de otras configuraciones
app.use(cors({
  origin: function (origin, callback) {
    // Permitir requests sin origin (como apps móviles o Postman)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:4000',
      'http://192.168.56.1:3000',
      'https://vuela-vuela-project.vercel.app',
      'https://vuelavuela-project.onrender.com'
    ];
    
    // Permitir cualquier subdominio de vercel.app
    if (origin.includes('.vercel.app') || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de logging para debug (comentado para producción)
// app.use((req, res, next) => {
//   console.log(`📡 ${req.method} ${req.path} - Origin: ${req.get('Origin')} - User-Agent: ${req.get('User-Agent')?.substring(0, 50)}...`);
//   console.log(`🔑 Headers: ${JSON.stringify(req.headers, null, 2)}`);
//   if (req.body && Object.keys(req.body).length > 0) {
//     console.log(`📦 Body: ${JSON.stringify(req.body, null, 2)}`);
//   }
//   next();
// });

// Ruta de prueba simple
app.get("/api/test", (req, res) => {
  console.log("✅ Ruta de prueba llamada correctamente");
  res.json({ message: "Servidor funcionando correctamente", timestamp: new Date().toISOString() });
});

// Ruta de health check para verificar conectividad
app.get("/api/health", (req, res) => {
  res.status(200).json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    service: "VuelaVuela API"
  });
});

// Ruta para monitorear el estado del pool de conexiones
app.get("/api/pool-stats", (req, res) => {
  const stats = getPoolStats();
  const maxConnections = 4; // Debe coincidir con la configuración del pool (Clever Cloud permite max 5)
  
  res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    pool: {
      total: stats.totalCount,
      max: maxConnections,
      idle: stats.idleCount,
      waiting: stats.waitingCount,
      active: stats.totalCount - stats.idleCount,
      utilizationPercent: ((stats.totalCount / maxConnections) * 100).toFixed(1),
      status: stats.waitingCount > 0 ? 'saturated' : 
              stats.totalCount === maxConnections ? 'full' : 
              stats.idleCount === 0 ? 'busy' : 'healthy'
    },
    warnings: [
      ...(stats.waitingCount > 0 ? [`⚠️ ${stats.waitingCount} peticiones esperando conexión`] : []),
      ...(stats.totalCount === maxConnections && stats.idleCount === 0 ? ['⚠️ Pool saturado - Todas las conexiones en uso'] : [])
    ]
  });
});

app.use("/api", routes);

const PORT = process.env.PORT || 4000;

// Función para inicializar el servidor con migraciones específicas
async function initializeServer() {
  try {
    console.log('🎯 Ejecutando migraciones específicas de asientos JSON...');
    const success = await runAsientosMigrations();
    
    if (success) {
      console.log('✅ Migraciones de asientos completadas exitosamente');
    } else {
      console.log('⚠️ Algunas migraciones fallaron, pero el servidor continuará');
    }
    
    // Iniciar servidor después de las migraciones
    startServer();
  } catch (error) {
    console.error('❌ Error durante la inicialización:', error);
    console.log('⚠️ Iniciando servidor sin migraciones...');
    startServer();
  }
}

// Función para iniciar el servidor
function startServer() {
  // Configurar Socket.io handlers
  console.log('🔌 Configurando Socket.io handlers...');
  setupSocketHandlers(io);
  
  // Inicializar cron jobs para reservas
  console.log('⏰ Inicializando cron jobs...');
  inicializarCronJobs();
  
  server.listen(PORT, (err) => {
    if (err) {
      console.error('❌ Error al iniciar el servidor:', err);
      process.exit(1);
    }
    console.log(`🚀 Servidor HTTP corriendo en http://localhost:${PORT}/api`);
    console.log(`💬 Servidor Socket.io corriendo en ws://localhost:${PORT}`);
    console.log(`🔧 Servidor también accesible en http://0.0.0.0:${PORT}/api`);
    console.log(`🌐 Servidor escuchando en todas las interfaces del puerto ${PORT}`);
  });

  server.on('error', (err) => {
    console.error('❌ Error al iniciar el servidor:', err);
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Puerto ${PORT} ya está en uso`);
    }
  });

  server.on('listening', () => {
    console.log('✅ Servidor escuchando correctamente en el puerto', PORT);
    console.log('📡 Intentando realizar auto-test...');
    
    // Auto-test interno
    setTimeout(() => {
      import('http').then(http => {
        const req = http.request({
          hostname: 'localhost',
          port: PORT,
          path: '/api/test',
          method: 'GET'
        }, (res) => {
          console.log('✅ Auto-test exitoso, servidor respondiendo correctamente');
        });
        
        req.on('error', (err) => {
          console.error('❌ Auto-test falló:', err.message);
        });
        
        req.end();
      });
    }, 1000);
  });
}

// Inicializar servidor con migraciones
initializeServer();
