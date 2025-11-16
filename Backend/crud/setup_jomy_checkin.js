const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'vuelavuela',
  password: '1234',
  port: 5432,
});

async function setupJomyCheckIn() {
  try {
    console.log('🔧 Configurando datos para check-in de Jomy...');
    
    // 1. Buscar la compra del usuario 14 que sabemos que existe
    const compraQuery = `
      SELECT c.*, cl.nombres, cl.apellidos, cl.dni 
      FROM compra c 
      INNER JOIN cliente cl ON c.idcliente = cl.idcliente 
      WHERE c.idcliente = $1 AND c.estado = 'completada'
      LIMIT 1
    `;
    const compraResult = await pool.query(compraQuery, [14]);
    
    if (compraResult.rows.length === 0) {
      console.log('❌ No se encontró compra para usuario 14');
      return;
    }
    
    const compra = compraResult.rows[0];
    console.log('✅ Compra encontrada:', compra);
    
    // 2. Verificar si ya hay viajeros para esta compra
    const viajerosExistentes = await pool.query(
      'SELECT * FROM viajeros_compra WHERE idcompra = $1',
      [compra.idcompra]
    );
    
    if (viajerosExistentes.rows.length > 0) {
      console.log('📝 Viajeros existentes:', viajerosExistentes.rows);
      
      // Actualizar el documento del primer viajero al DNI de Jomy
      const updateQuery = `
        UPDATE viajeros_compra 
        SET documento = $1, nombres = $2, apellidos = $3
        WHERE idcompra = $4
      `;
      await pool.query(updateQuery, ['1287237801', 'Jonathan', 'Morales', compra.idcompra]);
      console.log('🔄 DNI actualizado a 1287237801');
    } else {
      console.log('➕ Insertando nuevo viajero...');
      
      // Insertar nuevo viajero con DNI de Jomy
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
        '1287237801',      // DNI de Jomy
        'Jonathan',        // Nombres
        'Morales',         // Apellidos
        '1990-01-15',      // Fecha nacimiento
        'M',               // Genero
        '+57 300 123 4567', // Telefono
        'jomy@example.com', // Correo
        'Contacto Emergencia', // Nombre contacto
        '+57 300 987 6543', // Telefono contacto
        '12A',             // Numero silla
        'economica'        // Clase
      ]);
      
      console.log('✅ Viajero insertado:', insertResult.rows[0]);
    }
    
    // 3. Probar la búsqueda por documento
    console.log('\n🧪 Probando búsqueda por documento...');
    const testQuery = `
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
    
    const testResult = await pool.query(testQuery, ['1287237801']);
    console.log('🎯 Resultados de búsqueda:', testResult.rows);
    
    if (testResult.rows.length > 0) {
      console.log('✅ ¡Check-in por DNI configurado correctamente!');
      console.log('🛫 Vuelo encontrado:', {
        codigo: `VV-${testResult.rows[0].idvuelo}`,
        ruta: `${testResult.rows[0].origen} → ${testResult.rows[0].destino}`,
        fecha: testResult.rows[0].fechasalida,
        pasajero: `${testResult.rows[0].nombres} ${testResult.rows[0].apellidos}`,
        documento: testResult.rows[0].documento
      });
    } else {
      console.log('❌ Aún no se encuentra el vuelo por DNI');
    }
    
    await pool.end();
  } catch (error) {
    console.error('❌ Error:', error);
    await pool.end();
  }
}

setupJomyCheckIn();