const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'vuelavuela',
  password: '1234',
  port: 5432,
});

async function insertJomyViajeroData() {
  try {
    console.log('=== Verificando compra del usuario 14 ===');
    
    // Verificar si hay una compra del usuario 14
    const compraQuery = 'SELECT * FROM compra WHERE idcliente = $1 ORDER BY idcompra LIMIT 1';
    const compraResult = await pool.query(compraQuery, [14]);
    console.log('Compra encontrada:', compraResult.rows);
    
    if (compraResult.rows.length > 0) {
      const compra = compraResult.rows[0];
      
      // Verificar si ya hay viajeros para esta compra
      const viajerosQuery = 'SELECT * FROM viajeros_compra WHERE idcompra = $1';
      const viajerosResult = await pool.query(viajerosQuery, [compra.idcompra]);
      console.log('Viajeros existentes:', viajerosResult.rows);
      
      if (viajerosResult.rows.length === 0) {
        console.log('\n=== Insertando datos de viajero para Jomy ===');
        
        // Insertar viajero con DNI de Jomy
        const insertQuery = `
          INSERT INTO viajeros_compra (
            idcompra, documento, nombres, apellidos, fechanacimiento, 
            genero, telefono, correo, nombrecontacto, telefonocontacto, 
            numerosilla, clase
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12
          ) RETURNING *
        `;
        
        const insertResult = await pool.query(insertQuery, [
          compra.idcompra,
          '1287237801', // DNI de Jomy
          'Jonathan',
          'Morales',
          '1990-01-15',
          'M',
          '+57 300 123 4567',
          'jomy@example.com',
          'Contacto Emergencia',
          '+57 300 987 6543',
          '12A',
          'economica'
        ]);
        
        console.log('Viajero insertado:', insertResult.rows[0]);
      } else {
        console.log('Ya existen viajeros para esta compra');
        
        // Actualizar el documento del primer viajero al DNI de Jomy
        const updateQuery = 'UPDATE viajeros_compra SET documento = $1 WHERE idcompra = $2';
        const updateResult = await pool.query(updateQuery, ['1287237801', compra.idcompra]);
        console.log('Viajero actualizado. Filas afectadas:', updateResult.rowCount);
      }
    }
    
    // Verificar que ahora funcione la búsqueda por documento
    console.log('\n=== Verificando búsqueda por documento ===');
    const searchQuery = `
      SELECT 
        c.*,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        v.fechallegada,
        v.horallegada,
        v.duracion,
        v.aerolinea,
        vc.nombres,
        vc.apellidos,
        vc.numerosilla,
        vc.clase,
        vc.documento
      FROM viajeros_compra vc
      INNER JOIN compra c ON vc.idcompra = c.idcompra
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      WHERE vc.documento = $1 AND c.estado = 'completada'
      ORDER BY c.fechacompra DESC
    `;
    
    const searchResult = await pool.query(searchQuery, ['1287237801']);
    console.log('Compras encontradas por DNI:', searchResult.rows);
    
    await pool.end();
  } catch (error) {
    console.error('Error:', error);
    await pool.end();
  }
}

insertJomyViajeroData();