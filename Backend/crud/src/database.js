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
  
  // ===== CONFIGURACIÓN ULTRA-AGRESIVA PARA BASES DE DATOS EN LA NUBE =====
  max: 2,                     // MÁXIMO 2 conexiones simultáneas (extremadamente conservador)
  min: 0,                     // SIN conexiones mínimas (ahorro máximo de recursos)
  idleTimeoutMillis: 5000,    // Cerrar conexiones inactivas INMEDIATAMENTE (5 segundos)
  connectionTimeoutMillis: 6000, // Timeout corto para obtener conexión (6 segundos)
  
  // Timeouts agresivos para evitar conexiones colgadas
  acquireTimeoutMillis: 8000,     // Timeout muy corto para adquirir conexión (8 segundos)
  
  // Optimizaciones para rotación de conexiones
  allowExitOnIdle: true,         // Permitir que el proceso termine si no hay actividad
  maxUses: 5000,                 // Renovar conexiones después de 5000 usos
  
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
  console.log('🔗 Nueva conexión establecida al pool de base de datos');
});

pool.on('acquire', (client) => {
  console.log('📥 Conexión adquirida del pool');
});

pool.on('release', (client) => {
  console.log('📤 Conexión liberada al pool');
});

pool.on('remove', (client) => {
  console.log('🗑️ Conexión removida del pool');
});

pool.on('error', (err, client) => {
  console.error('❌ Error inesperado en cliente de BD:', err);
});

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
