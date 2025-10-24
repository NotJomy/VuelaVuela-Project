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
  
  // Configuración optimizada para reducir el número de conexiones
  max: 10,                    // Máximo 10 conexiones simultáneas (reducido de 20 por defecto)
  min: 2,                     // Mínimo 2 conexiones en el pool
  idleTimeoutMillis: 30000,   // Cerrar conexiones inactivas después de 30 segundos
  connectionTimeoutMillis: 10000, // Timeout para obtener una conexión del pool (10 segundos)
  
  // Configuración para evitar conexiones colgadas
  acquireTimeoutMillis: 60000,    // Timeout para adquirir una conexión (60 segundos)
  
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
