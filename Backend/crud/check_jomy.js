const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'vuelavuela',
  password: '1234',
  port: 5432,
});

async function checkJomyData() {
  try {
    console.log('=== Buscando datos de Jomy ===');
    
    // Buscar cliente por DNI o nombre
    const clienteQuery = 'SELECT * FROM cliente WHERE dni = $1 OR nombres ILIKE $2';
    const clienteResult = await pool.query(clienteQuery, ['1287237801', '%jomy%']);
    console.log('Cliente encontrado:', clienteResult.rows);
    
    if (clienteResult.rows.length > 0) {
      const cliente = clienteResult.rows[0];
      console.log('\n=== Compras del cliente ===');
      const comprasQuery = 'SELECT * FROM compra WHERE idcliente = $1';
      const comprasResult = await pool.query(comprasQuery, [cliente.idcliente]);
      console.log('Compras encontradas:', comprasResult.rows);
      
      if (comprasResult.rows.length > 0) {
        console.log('\n=== Viajeros de las compras ===');
        for (const compra of comprasResult.rows) {
          const viajerosQuery = 'SELECT * FROM viajeros_compra WHERE idcompra = $1';
          const viajerosResult = await pool.query(viajerosQuery, [compra.idcompra]);
          console.log(`Viajeros de compra ${compra.idcompra}:`, viajerosResult.rows);
        }
      }
    }
    
    // Buscar directamente por documento en viajeros_compra
    console.log('\n=== Búsqueda directa por documento ===');
    const docQuery = 'SELECT * FROM viajeros_compra WHERE documento = $1';
    const docResult = await pool.query(docQuery, ['1287237801']);
    console.log('Viajeros con DNI 1287237801:', docResult.rows);
    
    // Buscar todas las compras con sus viajeros para verificar estructura
    console.log('\n=== Todas las compras con viajeros ===');
    const allQuery = `
      SELECT c.idcompra, c.idcliente, vc.documento, vc.nombres, vc.apellidos 
      FROM compra c 
      LEFT JOIN viajeros_compra vc ON c.idcompra = vc.idcompra 
      ORDER BY c.idcompra LIMIT 10
    `;
    const allResult = await pool.query(allQuery);
    console.log('Muestra de compras con viajeros:', allResult.rows);
    
    await pool.end();
  } catch (error) {
    console.error('Error:', error);
    await pool.end();
  }
}

checkJomyData();