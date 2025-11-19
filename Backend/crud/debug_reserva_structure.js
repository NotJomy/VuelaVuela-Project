// Script para verificar la estructura de la tabla reserva
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'vuelavuela',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function checkReservaTable() {
  try {
    console.log('🔍 Verificando estructura de tabla reserva...\n');

    // 1. Verificar estructura de la tabla
    console.log('📋 Estructura de la tabla reserva:');
    const structureQuery = `
      SELECT 
        column_name, 
        data_type, 
        is_nullable, 
        column_default
      FROM information_schema.columns 
      WHERE table_name = 'reserva' 
      ORDER BY ordinal_position;
    `;
    
    const structureResult = await pool.query(structureQuery);
    console.table(structureResult.rows);

    // 2. Verificar constraints
    console.log('\n🛡️ Constraints de la tabla reserva:');
    const constraintsQuery = `
      SELECT 
        tc.constraint_name,
        tc.constraint_type,
        cc.check_clause
      FROM information_schema.table_constraints tc
      LEFT JOIN information_schema.check_constraints cc
        ON tc.constraint_name = cc.constraint_name
      WHERE tc.table_name = 'reserva';
    `;
    
    const constraintsResult = await pool.query(constraintsQuery);
    console.table(constraintsResult.rows);

    // 3. Verificar si hay datos existentes
    console.log('\n📊 Datos existentes en reserva:');
    const countQuery = 'SELECT COUNT(*) as total_reservas FROM reserva';
    const countResult = await pool.query(countQuery);
    console.log(`Total de reservas: ${countResult.rows[0].total_reservas}`);

    // 4. Verificar estados únicos existentes
    console.log('\n🏷️ Estados únicos en tabla reserva:');
    const statesQuery = `
      SELECT estado, COUNT(*) as cantidad 
      FROM reserva 
      WHERE estado IS NOT NULL
      GROUP BY estado
      ORDER BY cantidad DESC
    `;
    const statesResult = await pool.query(statesQuery);
    console.table(statesResult.rows);

    // 5. Probar inserción con estado pendiente
    console.log('\n🧪 Probando inserción con estado pendiente...');
    const testQuery = `
      INSERT INTO reserva (idcliente, idvuelo, fechareserva, vigencia, totalreserva, estado, codigoreserva)
      VALUES (1, 1, NOW(), 24, 100000, 'pendiente', $1)
      RETURNING *
    `;
    
    const testCode = `TEST_${Date.now()}`;
    
    try {
      const testResult = await pool.query(testQuery, [testCode]);
      console.log('✅ Inserción exitosa:', testResult.rows[0]);
      
      // Limpiar
      await pool.query('DELETE FROM reserva WHERE codigoreserva = $1', [testCode]);
      console.log('🧹 Registro de prueba eliminado');
      
    } catch (insertError) {
      console.log('❌ Error en inserción:', insertError.message);
    }

  } catch (error) {
    console.error('❌ Error general:', error.message);
  } finally {
    await pool.end();
  }
}

checkReservaTable();