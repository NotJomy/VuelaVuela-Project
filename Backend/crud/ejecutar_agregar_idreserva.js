import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
});

async function agregarIdReserva() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Agregando columna idreserva a la tabla tiquete...\n');

    // Agregar columna idreserva
    console.log('📝 Agregando columna idreserva...');
    await client.query('ALTER TABLE tiquete ADD COLUMN IF NOT EXISTS idreserva INTEGER');
    console.log('✅ Columna idreserva agregada exitosamente\n');
    
    // Agregar foreign key constraint
    console.log('🔗 Agregando constraint de foreign key...');
    try {
      await client.query(`
        ALTER TABLE tiquete 
        ADD CONSTRAINT tiquete_idreserva_fkey 
        FOREIGN KEY (idreserva) REFERENCES reserva(idreserva)
        ON DELETE CASCADE
      `);
      console.log('✅ Constraint agregado exitosamente\n');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('⚠️  El constraint ya existe, continuando...\n');
      } else {
        throw error;
      }
    }
    
    // Verificar la estructura actualizada
    console.log('🔍 Verificando estructura actualizada de la tabla tiquete:\n');
    const result = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'tiquete'
      ORDER BY ordinal_position
    `);
    
    console.log('Columnas de la tabla tiquete:');
    console.table(result.rows);
    
    console.log('\n✅ Migración completada exitosamente!');
    
  } catch (error) {
    console.error('❌ Error ejecutando migración:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    client.release();
    await pool.end();
  }
}

agregarIdReserva();
