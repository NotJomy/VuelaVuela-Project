import pool from './src/database.js';

async function fixSystemDates() {
  const client = await pool.connect();
  
  try {
    console.log('🔧 Intentando corregir problema de fechas...\n');
    
    // Verificar si existe una configuración de ajuste temporal
    const configResult = await client.query(`
      SELECT value FROM config_sistema WHERE key = 'time_adjustment_years' LIMIT 1
    `).catch(() => ({ rows: [] }));
    
    let timeAdjustment = 0;
    if (configResult.rows.length > 0) {
      timeAdjustment = parseInt(configResult.rows[0].value);
      console.log(`⚙️ Ajuste temporal configurado: ${timeAdjustment} años`);
    } else {
      // Si no existe configuración, detectar automáticamente
      const currentYear = new Date().getFullYear();
      if (currentYear > 2024) {
        timeAdjustment = 2024 - currentYear;
        console.log(`🔍 Detectado año incorrecto: ${currentYear}. Aplicando ajuste: ${timeAdjustment} años`);
        
        // Crear tabla de configuración si no existe
        await client.query(`
          CREATE TABLE IF NOT EXISTS config_sistema (
            id SERIAL PRIMARY KEY,
            key VARCHAR(100) UNIQUE NOT NULL,
            value TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          )
        `);
        
        // Guardar configuración
        await client.query(`
          INSERT INTO config_sistema (key, value) 
          VALUES ('time_adjustment_years', $1)
          ON CONFLICT (key) DO UPDATE SET value = $1
        `, [timeAdjustment.toString()]);
        
        console.log(`💾 Configuración de ajuste temporal guardada`);
      }
    }
    
    if (timeAdjustment !== 0) {
      console.log(`\n✅ Aplicando ajuste de ${Math.abs(timeAdjustment)} ${timeAdjustment < 0 ? 'años hacia atrás' : 'años hacia adelante'}`);
      console.log(`📝 Para usar fecha correcta en reservas, usar:`);
      console.log(`   CURRENT_TIMESTAMP + INTERVAL '${timeAdjustment} years'`);
      
      // Probar fecha corregida
      const correctedTimeResult = await client.query(`
        SELECT CURRENT_TIMESTAMP + INTERVAL '${timeAdjustment} years' as corrected_time
      `);
      console.log(`⏰ Fecha corregida: ${correctedTimeResult.rows[0].corrected_time}`);
      
    } else {
      console.log('✅ No se requiere ajuste temporal');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

fixSystemDates();