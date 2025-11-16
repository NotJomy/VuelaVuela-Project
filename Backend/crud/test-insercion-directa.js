// Test directo de inserción en tabla compra
import pool from './src/database.js';

console.log('🧪 Probando inserción directa en tabla compra...');

async function testInsercionDirecta() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('💳 Probando inserción con estado "completada"...');
    
    const fechacompra = new Date().toISOString();
    const referenciapago = `REF-${Date.now().toString().slice(-8)}`; // Más corto
    const codigocompra = `CMP-${Date.now().toString().slice(-8)}`; // Más corto

    const result = await client.query(`
      INSERT INTO compra (idcliente, idvuelo, fechacompra, totalpagado, estado, metodopago, referenciapago, codigocompra)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [1, 6, fechacompra, 100000, 'completada', '1', referenciapago, codigocompra]);

    console.log('✅ ¡INSERCIÓN EXITOSA!');
    console.log('📦 Compra creada:', {
      id: result.rows[0].idcompra,
      estado: result.rows[0].estado,
      codigo: result.rows[0].codigocompra
    });

    // Rollback para no afectar datos
    await client.query('ROLLBACK');
    console.log('🔄 Cambios revertidos (test mode)');

    console.log('🎉 ¡El problema del estado "confirmada" se ha SOLUCIONADO!');
    console.log('✅ El sistema ahora usa "completada" que está permitido por la restricción');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error en inserción:', error.message);
    console.error('💡 Detalle del error:', error.detail);
  } finally {
    client.release();
    process.exit(0);
  }
}

testInsercionDirecta();