import pool from './src/database.js';

async function checkAdmin() {
  try {
    const result = await pool.query('SELECT * FROM administrador WHERE idadmin = 1');
    console.log('Admin encontrado:', result.rows[0] || 'No encontrado');
    
    if (result.rows.length === 0) {
      console.log('Creando admin de prueba...');
      const insertResult = await pool.query(`
        INSERT INTO administrador (
          cedula, usuario, nombre, apellido, correo, contrasena, 
          fechanacimiento, genero, direccionfacturacion, pais, activo
        ) 
        VALUES (
          12345678, 'admin_test', 'Admin', 'Test', 'test@admin.com', 
          '$2b$10$abcd1234567890', '1990-01-01', 'Masculino', 'Test Address', 'Colombia', true
        )
        RETURNING idadmin, usuario, nombre, apellido, correo
      `);
      console.log('Admin creado:', insertResult.rows[0]);
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkAdmin();