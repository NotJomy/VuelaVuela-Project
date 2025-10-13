import pool from './src/database.js';

console.log('🔍 Verificando vuelos en la base de datos...');
try {
  const result = await pool.query('SELECT * FROM Vuelo ORDER BY fechasalida, horasalida');
  console.log(`📊 Total de vuelos: ${result.rows.length}`);
  
  result.rows.forEach(vuelo => {
    console.log(`✈️  ${vuelo.codigovuelo}: ${vuelo.origen} → ${vuelo.destino} (${vuelo.fechasalida}) - $${vuelo.costo} - Estado: ${vuelo.estado}`);
  });
  
  // Buscar específicamente vuelos de Bogotá a Medellín
  console.log('\n🔎 Buscando vuelos específicos BOG → MDE (2025-10-15):');
  const specific = await pool.query(`
    SELECT * FROM Vuelo 
    WHERE LOWER(origen) = LOWER('Bogotá') 
    AND LOWER(destino) = LOWER('Medellín') 
    AND fechaSalida = '2025-10-15'
    AND estado = 'disponible'
    AND asientosDisponibles > 0
    ORDER BY horaSalida ASC
  `);
  console.log(`Encontrados: ${specific.rows.length}`);
  specific.rows.forEach(vuelo => {
    console.log(`  ${vuelo.codigovuelo}: ${vuelo.origen} → ${vuelo.destino} a las ${vuelo.horasalida}`);
  });
  
} catch (error) {
  console.error('❌ Error:', error.message);
} finally {
  process.exit(0);
}