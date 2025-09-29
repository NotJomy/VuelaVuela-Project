import pool from "../database.js";

// Verificar si un email ya existe en cualquiera de las tablas (Cliente, Administrador, Root)
export const checkEmailExists = async (email) => {
  console.log('🔍 === Verificando email duplicado ===');
  console.log('📧 Email a verificar:', email);
  
  // Nota: Los usuarios ROOT típicamente no tienen email, pero verificamos por consistencia
  // Si en el futuro se agrega campo email a Root, esta función ya estará preparada
  
  // Buscar en tabla Cliente
  const clienteQuery = `SELECT 'cliente' as tabla, correo FROM Cliente WHERE correo = $1`;
  const clienteResult = await pool.query(clienteQuery, [email]);
  
  if (clienteResult.rows.length > 0) {
    console.log('❌ Email ya existe en tabla Cliente');
    return { exists: true, table: 'cliente', data: clienteResult.rows[0] };
  }
  
  // Buscar en tabla Administrador
  const adminQuery = `SELECT 'administrador' as tabla, correo FROM Administrador WHERE correo = $1`;
  const adminResult = await pool.query(adminQuery, [email]);
  
  if (adminResult.rows.length > 0) {
    console.log('❌ Email ya existe en tabla Administrador');
    return { exists: true, table: 'administrador', data: adminResult.rows[0] };
  }
  
  console.log('✅ Email disponible en todas las tablas');
  return { exists: false, table: null, data: null };
};

// Verificar si un usuario ya existe en cualquiera de las tres tablas (Cliente, Administrador, Root)
export const checkUsernameExists = async (username) => {
  console.log('🔍 === Verificando username duplicado ===');
  console.log('👤 Username a verificar:', username);
  
  // Buscar en tabla Root PRIMERO (mayor prioridad)
  const rootQuery = `SELECT 'root' as tabla, usuario FROM Root WHERE usuario = $1`;
  const rootResult = await pool.query(rootQuery, [username]);
  
  if (rootResult.rows.length > 0) {
    console.log('❌ Username ya existe en tabla Root (SUPER ADMINISTRADOR)');
    return { exists: true, table: 'root', data: rootResult.rows[0] };
  }
  
  // Buscar en tabla Cliente
  const clienteQuery = `SELECT 'cliente' as tabla, usuario FROM Cliente WHERE usuario = $1`;
  const clienteResult = await pool.query(clienteQuery, [username]);
  
  if (clienteResult.rows.length > 0) {
    console.log('❌ Username ya existe en tabla Cliente');
    return { exists: true, table: 'cliente', data: clienteResult.rows[0] };
  }
  
  // Buscar en tabla Administrador
  const adminQuery = `SELECT 'administrador' as tabla, usuario FROM Administrador WHERE usuario = $1`;
  const adminResult = await pool.query(adminQuery, [username]);
  
  if (adminResult.rows.length > 0) {
    console.log('❌ Username ya existe en tabla Administrador');
    return { exists: true, table: 'administrador', data: adminResult.rows[0] };
  }
  
  console.log('✅ Username disponible en todas las tablas');
  return { exists: false, table: null, data: null };
};

// Verificar si una cédula ya existe en cualquiera de las dos tablas
export const checkCedulaExists = async (cedula, excludeAdminId = null) => {
  console.log('🔍 === Verificando cédula duplicada ===');
  console.log('🆔 Cédula a verificar:', cedula);
  console.log('🚫 Excluir admin ID:', excludeAdminId);
  
  // Buscar en tabla Cliente
  const clienteQuery = `SELECT 'cliente' as tabla, cedula FROM Cliente WHERE cedula = $1`;
  const clienteResult = await pool.query(clienteQuery, [cedula]);
  
  if (clienteResult.rows.length > 0) {
    console.log('❌ Cédula ya existe en tabla Cliente');
    return { exists: true, table: 'cliente', data: clienteResult.rows[0] };
  }
  
  // Buscar en tabla Administrador (excluyendo el admin especificado si se proporciona)
  let adminQuery = `SELECT 'administrador' as tabla, cedula, idadmin FROM Administrador WHERE cedula = $1`;
  let adminParams = [cedula];
  
  if (excludeAdminId) {
    adminQuery += ` AND idadmin != $2`;
    adminParams.push(excludeAdminId);
  }
  
  const adminResult = await pool.query(adminQuery, adminParams);
  
  if (adminResult.rows.length > 0) {
    console.log('❌ Cédula ya existe en tabla Administrador');
    return { exists: true, table: 'administrador', data: adminResult.rows[0] };
  }
  
  console.log('✅ Cédula disponible');
  return { exists: false, table: null, data: null };
};

// Función integral para verificar todos los campos únicos
export const validateUniqueFields = async (email, username, cedula, excludeAdminId = null) => {
  console.log('🛡️ === VALIDACIÓN INTEGRAL DE CAMPOS ÚNICOS ===');
  console.log('🚫 Excluir admin ID:', excludeAdminId);
  
  const errors = [];
  
  // Verificar email (solo si se proporciona)
  if (email) {
    const emailCheck = await checkEmailExists(email);
    if (emailCheck.exists) {
      let message;
      if (emailCheck.table === 'root') {
        message = 'El correo electrónico ya está registrado como SUPER ADMINISTRADOR (ROOT)';
      } else if (emailCheck.table === 'administrador') {
        message = 'El correo electrónico ya está registrado como administrador';
      } else {
        message = 'El correo electrónico ya está registrado como cliente';
      }
      
      errors.push({
        field: 'email',
        message: message,
        table: emailCheck.table
      });
    }
  }
  
  // Verificar username (solo si se proporciona)
  if (username) {
    const usernameCheck = await checkUsernameExists(username);
    if (usernameCheck.exists) {
      let message;
      if (usernameCheck.table === 'root') {
        message = 'El nombre de usuario ya está registrado como SUPER ADMINISTRADOR (ROOT)';
      } else if (usernameCheck.table === 'administrador') {
        message = 'El nombre de usuario ya está registrado como administrador';
      } else {
        message = 'El nombre de usuario ya está registrado como cliente';
      }
      
      errors.push({
        field: 'username',
        message: message,
        table: usernameCheck.table
      });
    }
  }
  
  // Verificar cédula (solo si se proporciona)
  if (cedula) {
    const cedulaCheck = await checkCedulaExists(cedula, excludeAdminId);
    if (cedulaCheck.exists) {
      let message;
      if (cedulaCheck.table === 'root') {
        message = 'La cédula ya está registrada como SUPER ADMINISTRADOR (ROOT)';
      } else if (cedulaCheck.table === 'administrador') {
        message = 'La cédula ya está registrada como administrador';
      } else {
        message = 'La cédula ya está registrada como cliente';
      }
      
      errors.push({
        field: 'cedula',
        message: message,
        table: cedulaCheck.table
      });
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
};