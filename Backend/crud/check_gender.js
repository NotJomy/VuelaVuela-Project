import pool from './src/database.js';

async function checkGenderConstraint() {
  try {
    const result = await pool.query(`
      SELECT 
        cc.check_clause
      FROM information_schema.check_constraints cc
      JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name = ccu.constraint_name
      WHERE ccu.table_name = 'administrador' AND ccu.column_name = 'genero'
    `);
    console.log('Restricción de género:', result.rows[0]?.check_clause || 'No encontrada');
    
    // También verificar valores existentes
    const existingValues = await pool.query('SELECT DISTINCT genero FROM administrador LIMIT 10');
    console.log('Valores existentes de género:', existingValues.rows.map(r => r.genero));
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkGenderConstraint();