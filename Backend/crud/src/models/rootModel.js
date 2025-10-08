import pool from "../database.js";

// Obtener root por usuario
export const getRootByUsuario = async (usuario) => {
  
  try {
    const result = await pool.query("SELECT * FROM Root WHERE usuario = $1", [usuario]);
    
    
    if (result.rows.length > 0) {
      const user = result.rows[0];
      return user;
    } else {
      return null;
    }
  } catch (error) {
    console.error("💥 Error en consulta getRootByUsuario:", error);
    throw error;
  }
};

// Obtener todos los usuarios ROOT (para debugging)
export const getAllRootUsers = async () => {
  try {
    const query = 'SELECT idroot, usuario, created_at FROM Root ORDER BY created_at';
    const result = await pool.query(query);
    
    result.rows.forEach((user, index) => {
    });
    
    return result.rows;
  } catch (error) {
    console.error('❌ Error obteniendo usuarios ROOT:', error);
    throw error;
  }
};

// Verificar si existe la tabla Root y crearla si no existe
export const initializeRootTable = async () => {
  try {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS Root (
        usuario VARCHAR(50) PRIMARY KEY,
        contrasena VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;
    
    await pool.query(createTableQuery);
    
    // Verificar si existe algún usuario ROOT en la tabla
    const checkQuery = 'SELECT COUNT(*) FROM Root';
    const countResult = await pool.query(checkQuery);
    const userCount = parseInt(countResult.rows[0].count);
    
    if (userCount === 0) {
      await createDefaultRoot();
    } else {
    }
    
  } catch (error) {
    console.error('❌ Error inicializando tabla Root:', error);
    throw error;
  }
};

// Crear usuario root por defecto (solo para desarrollo inicial)
export const createDefaultRoot = async () => {
  try {
    const bcrypt = await import('bcryptjs');
    const defaultPassword = 'root123'; // Cambiar en producción
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    
    const query = `
      INSERT INTO Root (usuario, contrasena) 
      VALUES ($1, $2) 
      ON CONFLICT (usuario) DO NOTHING
      RETURNING *
    `;
    
    const result = await pool.query(query, ['root', hashedPassword]);
    
    if (result.rows.length > 0) {
    } else {
    }
    
  } catch (error) {
    console.error('❌ Error creando usuario root por defecto:', error);
    throw error;
  }
};

// Cambiar contraseña de root
export const updateRootPassword = async (usuario, newHashedPassword) => {
  
  const query = `
    UPDATE Root 
    SET contrasena = $1 
    WHERE usuario = $2 
    RETURNING usuario
  `;
  
  const result = await pool.query(query, [newHashedPassword, usuario]);
  return result.rows[0];
};

// Función para verificar y/o actualizar el hash de contraseña de un usuario ROOT
export const verifyAndUpdateRootPassword = async (usuario, plainTextPassword) => {
  try {
    
    const user = await getRootByUsuario(usuario);
    if (!user) {
      return { success: false, message: 'Usuario no encontrado' };
    }
    
    const bcrypt = await import('bcryptjs');
    
    // Verificar si la contraseña actual ya es un hash válido
    const isCurrentHashValid = user.contrasena && user.contrasena.startsWith('$2');
    
    if (isCurrentHashValid) {
      // La contraseña ya está hasheada, verificar si coincide
      const isMatch = await bcrypt.compare(plainTextPassword, user.contrasena);
      
      return { 
        success: isMatch, 
        message: isMatch ? 'Contraseña válida' : 'Contraseña incorrecta',
        needsUpdate: false
      };
    } else {
      // La contraseña no está hasheada o está en texto plano
      
      if (user.contrasena === plainTextPassword) {
        
        // Hashear la contraseña y actualizar
        const hashedPassword = await bcrypt.hash(plainTextPassword, 10);
        await updateRootPassword(usuario, hashedPassword);
        
        return { 
          success: true, 
          message: 'Contraseña válida y hash actualizado',
          needsUpdate: true
        };
      } else {
        return { 
          success: false, 
          message: 'Contraseña incorrecta',
          needsUpdate: false
        };
      }
    }
    
  } catch (error) {
    console.error("💥 Error verificando contraseña ROOT:", error);
    throw error;
  }
};
