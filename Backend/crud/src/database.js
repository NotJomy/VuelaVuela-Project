import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();
const { Pool } = pkg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  
  // ===== CONFIGURACIÓN PARA CLEVER CLOUD (MÁXIMO 5 CONEXIONES) =====
  max: 4,                     // Máximo 4 conexiones (dejar 1 libre para operaciones de emergencia)
  min: 1,                     // Mantener 1 conexión mínima activa (balance entre rendimiento y recursos)
  idleTimeoutMillis: 20000,   // Cerrar conexiones inactivas después de 20 segundos
  connectionTimeoutMillis: 10000, // Timeout de 10 segundos para obtener conexión
  
  // Timeouts para evitar conexiones colgadas
  acquireTimeoutMillis: 12000,    // Timeout de 12 segundos para adquirir conexión
  
  // Optimizaciones para rotación de conexiones
  allowExitOnIdle: false,        // No cerrar el proceso si hay inactividad (mantener servidor activo)
  maxUses: 7500,                 // Renovar conexiones después de 7500 usos (prevenir memory leaks)
  
  // Configuración SSL para producción (Clever Cloud)
  ssl: process.env.NODE_ENV === 'production' ? {
    rejectUnauthorized: false
  } : false,
  
  // Keep-alive optimizado para conexiones de larga duración mínima
  keepAlive: true,
  keepAliveInitialDelayMillis: 5000,
  
  // ===== CONFIGURACIONES ADICIONALES PARA OPTIMIZACIÓN =====
  // Configuración de statement timeout (5 segundos máximo por consulta)
  statement_timeout: 5000,
  // Timeout de query a nivel de conexión
  query_timeout: 5000,
});

// Event listeners para monitorear el pool
pool.on('connect', (client) => {
  const stats = getPoolStats();
  console.log(`🔗 Nueva conexión establecida | Total: ${stats.totalCount}, Idle: ${stats.idleCount}, Waiting: ${stats.waitingCount}`);
});

pool.on('acquire', (client) => {
  const stats = getPoolStats();
  console.log(`📥 Conexión adquirida | Total: ${stats.totalCount}, Idle: ${stats.idleCount}, Waiting: ${stats.waitingCount}`);
});

pool.on('release', (client) => {
  const stats = getPoolStats();
  console.log(`📤 Conexión liberada | Total: ${stats.totalCount}, Idle: ${stats.idleCount}, Waiting: ${stats.waitingCount}`);
});

pool.on('remove', (client) => {
  const stats = getPoolStats();
  console.log(`🗑️ Conexión removida | Total: ${stats.totalCount}, Idle: ${stats.idleCount}, Waiting: ${stats.waitingCount}`);
});

pool.on('error', (err, client) => {
  console.error('❌ Error inesperado en cliente de BD:', err);
  console.error('📊 Estado del pool en el momento del error:', getPoolStats());
});

// Función para obtener estadísticas del pool
export function getPoolStats() {
  return {
    totalCount: pool.totalCount,      // Total de conexiones (activas + idle)
    idleCount: pool.idleCount,        // Conexiones disponibles
    waitingCount: pool.waitingCount   // Peticiones esperando conexión
  };
}

// Función para logging de estadísticas
export function logPoolStats() {
  const stats = getPoolStats();
  console.log(`📊 [Pool Stats] Total: ${stats.totalCount}/${pool.options.max}, Idle: ${stats.idleCount}, Waiting: ${stats.waitingCount}`);
  
  // Alerta si se están agotando las conexiones
  if (stats.waitingCount > 0) {
    console.warn(`⚠️ [Pool Alert] Hay ${stats.waitingCount} peticiones esperando conexión!`);
  }
  
  if (stats.idleCount === 0 && stats.totalCount === pool.options.max) {
    console.warn(`⚠️ [Pool Alert] Pool saturado! Todas las ${pool.options.max} conexiones están en uso.`);
  }
}

// Monitoreo periódico del pool (cada 30 segundos)
setInterval(() => {
  const stats = getPoolStats();
  // Solo loggear si hay actividad o problemas
  if (stats.totalCount > 0 || stats.waitingCount > 0) {
    logPoolStats();
  }
}, 30000);

// Función para cerrar el pool correctamente al cerrar la aplicación
process.on('SIGINT', async () => {
  console.log('🔄 Cerrando pool de conexiones...');
  await pool.end();
  console.log('✅ Pool de conexiones cerrado');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('🔄 Cerrando pool de conexiones...');
  await pool.end();
  console.log('✅ Pool de conexiones cerrado');
  process.exit(0);
});

export default pool;
