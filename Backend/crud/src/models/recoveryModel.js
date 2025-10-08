import pool from "../database.js";

// Crear código de recuperación
export const createRecoveryCode = async (email, codigo, tipoUsuario) => {
  
  // Primero eliminar cualquier código previo para este email
  await deleteExpiredCodes(email);
  
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 15); // Expira en 15 minutos
  
  const query = `
    INSERT INTO CodigosRecuperacion (email, codigo, tipo_usuario, expires_at, usado, created_at) 
    VALUES ($1, $2, $3, $4, false, NOW()) 
    RETURNING *
  `;
  
  const result = await pool.query(query, [email, codigo, tipoUsuario, expiresAt]);
  return result.rows[0];
};

// Verificar código de recuperación
export const verifyRecoveryCode = async (email, codigo) => {
  
  const query = `
    SELECT * FROM CodigosRecuperacion 
    WHERE email = $1 AND codigo = $2 AND usado = false AND expires_at > NOW()
    ORDER BY created_at DESC 
    LIMIT 1
  `;
  
  const result = await pool.query(query, [email, codigo]);
  
  if (result.rows.length > 0) {
    return result.rows[0];
  } else {
    return null;
  }
};

// Marcar código como usado
export const markCodeAsUsed = async (id) => {
  const query = `
    UPDATE CodigosRecuperacion 
    SET usado = true, used_at = NOW() 
    WHERE id = $1 
    RETURNING *
  `;
  
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

// Eliminar códigos expirados y usados
export const deleteExpiredCodes = async (email = null) => {
  
  let query = `
    DELETE FROM CodigosRecuperacion 
    WHERE expires_at < NOW() OR usado = true
  `;
  
  let params = [];
  
  if (email) {
    query += ` OR email = $1`;
    params = [email];
  }
  
  const result = await pool.query(query, params);
  return result.rowCount;
};

// Buscar usuario por email (en ambas tablas)
export const findUserByEmail = async (email) => {
  
  // Buscar en tabla de clientes
  const clienteQuery = `SELECT 'cliente' as tipo, idCliente as id, nombre, apellido, correo FROM Cliente WHERE correo = $1`;
  const clienteResult = await pool.query(clienteQuery, [email]);
  
  if (clienteResult.rows.length > 0) {
    return clienteResult.rows[0];
  }
  
  // Buscar en tabla de administradores
  const adminQuery = `SELECT 'administrador' as tipo, idAdmin as id, nombre, apellido, correo FROM Administrador WHERE correo = $1`;
  const adminResult = await pool.query(adminQuery, [email]);
  
  if (adminResult.rows.length > 0) {
    return adminResult.rows[0];
  }
  
  return null;
};

// Actualizar contraseña del cliente
export const updateClientPassword = async (email, hashedPassword) => {
  
  const query = `
    UPDATE Cliente 
    SET contrasena = $1 
    WHERE correo = $2 
    RETURNING idCliente, nombre, apellido, correo
  `;
  
  const result = await pool.query(query, [hashedPassword, email]);
  return result.rows[0];
};

// Actualizar contraseña del administrador
export const updateAdminPassword = async (email, hashedPassword) => {
  
  const query = `
    UPDATE Administrador 
    SET contrasena = $1 
    WHERE correo = $2 
    RETURNING idAdmin, nombre, apellido, correo
  `;
  
  const result = await pool.query(query, [hashedPassword, email]);
  return result.rows[0];
};

// Función para crear la tabla si no existe (ejecutar una sola vez)
export const createRecoveryCodesTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS CodigosRecuperacion (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      codigo VARCHAR(6) NOT NULL,
      tipo_usuario VARCHAR(20) NOT NULL CHECK (tipo_usuario IN ('cliente', 'administrador')),
      expires_at TIMESTAMP NOT NULL,
      usado BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT NOW(),
      used_at TIMESTAMP NULL
    );
    
    CREATE INDEX IF NOT EXISTS idx_recovery_email ON CodigosRecuperacion(email);
    CREATE INDEX IF NOT EXISTS idx_recovery_expires ON CodigosRecuperacion(expires_at);
  `;
  
  try {
    await pool.query(query);
  } catch (error) {
    console.error('❌ Error creando tabla CodigosRecuperacion:', error);
    throw error;
  }
};
