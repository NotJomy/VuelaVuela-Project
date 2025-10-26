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
  
  // Configuración ultra-conservadora para evitar límites de conexión
  max: 5,                     // Máximo 5 conexiones simultáneas (muy conservador)
  min: 1,                     // Mínimo 1 conexión en el pool
  idleTimeoutMillis: 15000,   // Cerrar conexiones inactivas rápidamente (15 segundos)
  connectionTimeoutMillis: 5000, // Timeout corto para obtener conexión (5 segundos)
  
  // Configuración para evitar conexiones colgadas
  acquireTimeoutMillis: 10000,    // Timeout reducido para adquirir conexión (10 segundos)
  
  // Configuración SSL si es necesaria (para Clever Cloud)
  ssl: process.env.NODE_ENV === 'production' ? {
    rejectUnauthorized: false
  } : false,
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
