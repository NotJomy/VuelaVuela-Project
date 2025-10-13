import pool from './src/database.js';

console.log('📅 Actualizando fechas de vuelos a 2024...');

try {
  // Actualizar todas las fechas de 2025 a 2024
  const updateResult = await pool.query(`
    UPDATE Vuelo 
    SET fechasalida = fechasalida - INTERVAL '1 year',
        fechallegada = fechallegada - INTERVAL '1 year'
    WHERE EXTRACT(YEAR FROM fechasalida) = 2025
  `);
  
  console.log(`✅ Vuelos actualizados: ${updateResult.rowCount}`);
  
  // Verificar las nuevas fechas
  const result = await pool.query(`
    SELECT codigovuelo, origen, destino, fechasalida, fechallegada 
    FROM Vuelo 
    WHERE fechasalida BETWEEN '2024-10-15' AND '2024-10-16'
    ORDER BY fechasalida, horasalida
  `);
  
  console.log(`\n📊 Vuelos para octubre 2024: ${result.rows.length}`);
  result.rows.forEach(vuelo => {
    console.log(`✈️  ${vuelo.codigovuelo}: ${vuelo.origen} → ${vuelo.destino} (${vuelo.fechasalida.toDateString()})`);
  });
  
} catch (error) {
  console.error('❌ Error:', error.message);
} finally {
  process.exit(0);
}