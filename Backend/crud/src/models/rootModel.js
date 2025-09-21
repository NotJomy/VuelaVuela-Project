import pool from "../database.js";

// Obtener root por usuario
export const getRootByUsuario = async (usuario) => {
  console.log("🔍 === MODELO: getRootByUsuario ===");
  console.log("👤 Usuario buscado:", usuario);
  
  try {
    const result = await pool.query("SELECT * FROM Root WHERE usuario = $1", [usuario]);
    
    console.log(`📊 Resultados de la consulta: ${result.rows.length} fila(s) encontrada(s)`);
    
    if (result.rows.length > 0) {
      const user = result.rows[0];
      console.log("✅ Root encontrado:");
      console.log("   - ID:", user.idroot);
      console.log("   - Usuario:", user.usuario);
      console.log("   - Hash contraseña:", user.contrasena ? user.contrasena.substring(0, 10) + '...' : 'NULL');
      console.log("   - Fecha creación:", user.created_at || 'N/A');
      return user;
    } else {
      console.log("❌ Root no encontrado en la base de datos");
      console.log("🔍 Verifica que el usuario exista en la tabla Root");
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
    console.log("📋 === MODELO: getAllRootUsers ===");
    const query = 'SELECT idroot, usuario, created_at FROM Root ORDER BY created_at';
    const result = await pool.query(query);
    
    console.log(`✅ Encontrados ${result.rows.length} usuario(s) ROOT:`);
    result.rows.forEach((user, index) => {
      console.log(`${index + 1}. Usuario: ${user.usuario} | ID: ${user.idroot} | Creado: ${user.created_at || 'N/A'}`);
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
    console.log('✅ Tabla Root inicializada correctamente');
    
    // Verificar si existe algún usuario ROOT en la tabla
    const checkQuery = 'SELECT COUNT(*) FROM Root';
    const countResult = await pool.query(checkQuery);
    const userCount = parseInt(countResult.rows[0].count);
    
    if (userCount === 0) {
      console.log('⚠️ No existe ningún usuario ROOT, creando uno por defecto...');
      await createDefaultRoot();
    } else {
      console.log(`✅ Tabla Root ya tiene ${userCount} usuario(s) configurado(s)`);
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
      console.log('✅ Usuario root creado por defecto');
      console.log('⚠️ IMPORTANTE: Cambiar contraseña por defecto en producción');
      console.log('📝 Usuario: root');
      console.log('📝 Contraseña: root123');
    } else {
      console.log('ℹ️ Usuario root ya existe');
    }
    
  } catch (error) {
    console.error('❌ Error creando usuario root por defecto:', error);
    throw error;
  }
};

// Cambiar contraseña de root
export const updateRootPassword = async (usuario, newHashedPassword) => {
  console.log("🔐 === MODELO: Actualizando contraseña de root ===");
  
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
    console.log("🔐 === VERIFICANDO/ACTUALIZANDO CONTRASEÑA ROOT ===");
    console.log("👤 Usuario:", usuario);
    
    const user = await getRootByUsuario(usuario);
    if (!user) {
      console.log("❌ Usuario no encontrado");
      return { success: false, message: 'Usuario no encontrado' };
    }
    
    const bcrypt = await import('bcryptjs');
    
    // Verificar si la contraseña actual ya es un hash válido
    const isCurrentHashValid = user.contrasena && user.contrasena.startsWith('$2');
    console.log("🔍 ¿Contraseña actual es hash bcrypt?", isCurrentHashValid ? 'Sí' : 'No');
    
    if (isCurrentHashValid) {
      // La contraseña ya está hasheada, verificar si coincide
      const isMatch = await bcrypt.compare(plainTextPassword, user.contrasena);
      console.log("🔐 ¿Contraseña coincide con hash existente?", isMatch ? 'Sí' : 'No');
      
      return { 
        success: isMatch, 
        message: isMatch ? 'Contraseña válida' : 'Contraseña incorrecta',
        needsUpdate: false
      };
    } else {
      // La contraseña no está hasheada o está en texto plano
      console.log("⚠️ Contraseña no está hasheada correctamente");
      
      if (user.contrasena === plainTextPassword) {
        console.log("✅ Contraseña en texto plano coincide, actualizando hash...");
        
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