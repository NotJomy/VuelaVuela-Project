// Script para actualizar el constraint de estado en la tabla reserva
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'vuelavuela',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function updateReservaConstraint() {
  try {
    console.log('🔧 Actualizando constraint de estado en tabla reserva...\n');

    // 1. Verificar constraint actual
    console.log('📋 Constraint actual:');
    const currentConstraint = await pool.query(`
      SELECT 
        conname as constraint_name,
        pg_get_constraintdef(oid) as definition
      FROM pg_constraint 
      WHERE conname = 'reserva_estado_check' AND conrelid = 'reserva'::regclass;
    `);
    
    if (currentConstraint.rows.length > 0) {
      console.log('🛡️ Constraint existente:', currentConstraint.rows[0].definition);
    } else {
      console.log('❓ No se encontró constraint');
    }

    // 2. Verificar estados existentes en la tabla
    console.log('\n📊 Estados actualmente en uso:');
    const existingStates = await pool.query(`
      SELECT estado, COUNT(*) as cantidad 
      FROM reserva 
      WHERE estado IS NOT NULL
      GROUP BY estado
      ORDER BY cantidad DESC
    `);
    
    if (existingStates.rows.length > 0) {
      console.table(existingStates.rows);
    } else {
      console.log('📝 No hay reservas existentes');
    }

    // 3. Eliminar constraint existente
    console.log('\n🗑️ Eliminando constraint existente...');
    try {
      await pool.query('ALTER TABLE reserva DROP CONSTRAINT IF EXISTS reserva_estado_check;');
      console.log('✅ Constraint eliminado');
    } catch (dropError) {
      console.log('⚠️ Error eliminando constraint:', dropError.message);
    }

    // 4. Agregar nuevo constraint con estados correctos
    console.log('\n➕ Agregando nuevo constraint...');
    const newConstraint = `
      ALTER TABLE reserva 
      ADD CONSTRAINT reserva_estado_check 
      CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'expirada', 'activa', 'vencida', 'convertida'))
    `;
    
    try {
      await pool.query(newConstraint);
      console.log('✅ Nuevo constraint agregado exitosamente');
    } catch (addError) {
      console.log('❌ Error agregando constraint:', addError.message);
    }

    // 5. Verificar nuevo constraint
    console.log('\n🔍 Verificando nuevo constraint:');
    const newConstraintCheck = await pool.query(`
      SELECT 
        conname as constraint_name,
        pg_get_constraintdef(oid) as definition
      FROM pg_constraint 
      WHERE conname = 'reserva_estado_check' AND conrelid = 'reserva'::regclass;
    `);
    
    if (newConstraintCheck.rows.length > 0) {
      console.log('🛡️ Nuevo constraint:', newConstraintCheck.rows[0].definition);
    }

    // 6. Probar inserción con 'pendiente'
    console.log('\n🧪 Probando inserción con estado "pendiente"...');
    const testCode = `TEST_${Date.now()}`;
    
    try {
      const testResult = await pool.query(`
        INSERT INTO reserva (idcliente, idvuelo, fechareserva, vigencia, totalreserva, estado, codigoreserva)
        VALUES (1, 1, NOW(), 24, 100000, 'pendiente', $1)
        RETURNING *
      `, [testCode]);
      
      console.log('✅ Inserción exitosa con "pendiente":', testResult.rows[0]);
      
      // Limpiar
      await pool.query('DELETE FROM reserva WHERE codigoreserva = $1', [testCode]);
      console.log('🧹 Registro de prueba eliminado');
      
    } catch (testError) {
      console.log('❌ Error en prueba:', testError.message);
    }

    console.log('\n✅ Actualización de constraint completada');

  } catch (error) {
    console.error('❌ Error general:', error.message);
  } finally {
    await pool.end();
  }
}

updateReservaConstraint();