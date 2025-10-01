import pool from "../database.js";

// Crear admin
export const createAdmin = async (admin) => {
  const {
    cedula,
    usuario,
    nombre,
    apellido,
    correo,
    contrasena,
    fechaNacimiento,
    genero,
    direccionFacturacion,
    pais,
    estado,
    ciudad,
    imagen,
    requiere_completar_perfil = false,
  } = admin;

  // Primero, verificar si la columna requiere_completar_perfil existe, si no, agregarla
  try {
    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name = 'administrador' AND column_name = 'requiere_completar_perfil') THEN
          ALTER TABLE Administrador ADD COLUMN requiere_completar_perfil BOOLEAN DEFAULT false;
        END IF;
      END $$;
    `);
  } catch (error) {
    console.log('Columna requiere_completar_perfil ya existe o error al agregar:', error.message);
  }

  const query = `INSERT INTO Administrador (
    cedula, usuario, nombre, apellido, correo, contrasena, fechaNacimiento, genero,
    direccionFacturacion, pais, estado, ciudad, imagen, requiere_completar_perfil
  ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`;

  const result = await pool.query(query, [
    cedula,
    usuario,
    nombre,
    apellido,
    correo,
    contrasena,
    fechaNacimiento,
    genero,
    direccionFacturacion,
    pais,
    estado,
    ciudad,
    imagen,
    requiere_completar_perfil,
  ]);

  return result.rows[0];
};

// Obtener todos
export const getAllAdmins = async () => {
  const result = await pool.query("SELECT * FROM Administrador");
  return result.rows;
};

// Verificar si un admin requiere completar su perfil
export const requiresProfileCompletion = async (idadmin) => {
  try {
    console.log("🔍 AdminModel: Verificando perfil para idadmin:", idadmin);
    const result = await pool.query(
      "SELECT requiere_completar_perfil FROM Administrador WHERE idadmin = $1",
      [idadmin]
    );
    
    console.log("📊 AdminModel: Resultado de la consulta:", result.rows);
    
    if (result.rows.length === 0) {
      console.log("❌ AdminModel: No se encontró administrador con ID:", idadmin);
      return false;
    }
    
    const requiresCompletion = result.rows[0].requiere_completar_perfil === true;
    console.log("✅ AdminModel: ¿Requiere completar perfil?", requiresCompletion);
    return requiresCompletion;
  } catch (error) {
    // Si la columna no existe, asumir que no requiere completar perfil
    console.log('Error verificando perfil incompleto, asumiendo completo:', error.message);
    return false;
  }
};

// Completar perfil del administrador (primera vez)
export const completeAdminProfile = async (idadmin, profileData) => {
  const {
    cedula,
    nombre,
    apellido,
    fechaNacimiento,
    genero,
    direccionFacturacion,
    pais,
    estado,
    ciudad,
    contrasena, // Nueva contraseña (opcional)
    imagen,
  } = profileData;

  let query = `
    UPDATE Administrador 
    SET cedula = $2, nombre = $3, apellido = $4, fechaNacimiento = $5, 
        genero = $6, direccionFacturacion = $7, pais = $8, estado = $9, 
        ciudad = $10, requiere_completar_perfil = false, imagen = $11
  `;
  
  let values = [
    idadmin, cedula, nombre, apellido, fechaNacimiento,
    genero, direccionFacturacion, pais, estado, ciudad, imagen
  ];

  // Si se proporciona nueva contraseña, incluirla en la actualización
  if (contrasena) {
    query += `, contrasena = $12 WHERE idadmin = $1 RETURNING *`;
    values.push(contrasena);
  } else {
    query += ` WHERE idadmin = $1 RETURNING *`;
  }

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Obtener por ID
export const getAdminById = async (id) => {
  console.log("🔍 === MODELO: getAdminById iniciado ===");
  console.log("🆔 Buscando admin con ID:", id);
  
  const result = await pool.query("SELECT * FROM Administrador WHERE idadmin = $1", [id]);
  
  if (result.rows[0]) {
    console.log("✅ Admin encontrado:");
    console.log("📋 Campos disponibles:", Object.keys(result.rows[0]));
    console.log("🏠 Dirección de facturación:", result.rows[0].direccionFacturacion || result.rows[0].direccionfacturacion);
    console.log("📦 Objeto completo:", result.rows[0]);
  } else {
    console.log("❌ Admin no encontrado con ID:", id);
  }
  
  return result.rows[0];
};

// Obtener admin por usuario (para autenticación)
export const getAdminByUsuario = async (usuario) => {
  console.log("🔍 === MODELO: getAdminByUsuario ===");
  console.log("👤 Usuario buscado:", usuario);
  
  try {
    const result = await pool.query("SELECT * FROM Administrador WHERE usuario = $1", [usuario]);
    
    console.log(`📊 Resultados de la consulta: ${result.rows.length} fila(s) encontrada(s)`);
    
    if (result.rows.length > 0) {
      const user = result.rows[0];
      console.log("✅ Admin encontrado:");
      console.log("   - ID:", user.idadmin);
      console.log("   - Usuario:", user.usuario);
      console.log("   - Hash contraseña:", user.contrasena ? user.contrasena.substring(0, 10) + '...' : 'NULL');
      return user;
    } else {
      console.log("❌ Admin no encontrado en la base de datos");
      console.log("🔍 Verifica que el usuario exista en la tabla Administrador");
      return null;
    }
  } catch (error) {
    console.error("💥 Error en consulta getAdminByUsuario:", error);
    throw error;
  }
};

// Actualizar admin (parcial - solo campos proporcionados)
export const updateAdmin = async (id, admin) => {
  console.log("🔄 === MODELO: updateAdmin iniciado ===");
  console.log("🆔 ID del admin:", id);
  console.log("📦 Datos recibidos para actualizar:", admin);

  // Construir dinámicamente la query solo con los campos proporcionados
  const fields = [];
  const values = [];
  let paramIndex = 1;

  // Mapeo de campos permitidos para actualización
  const allowedFields = {
    cedula: 'cedula',
    usuario: 'usuario', 
    nombre: 'nombre',
    apellido: 'apellido',
    correo: 'correo',
    fechaNacimiento: 'fechaNacimiento',
    genero: 'genero',
    direccionFacturacion: 'direccionFacturacion',
    pais: 'pais',
    estado: 'estado',
    ciudad: 'ciudad',
    imagen: 'imagen'
  };

  // Solo agregar campos que están presentes en el objeto admin
  for (const [key, dbColumn] of Object.entries(allowedFields)) {
    if (admin.hasOwnProperty(key) && admin[key] !== undefined) {
      fields.push(`${dbColumn}=$${paramIndex}`);
      values.push(admin[key]);
      paramIndex++;
      console.log(`✅ Campo ${key} será actualizado:`, admin[key]);
    } else {
      console.log(`⚠️ Campo ${key} omitido (no proporcionado)`);
    }
  }

  if (fields.length === 0) {
    console.log("❌ No hay campos para actualizar");
    throw new Error("No hay campos para actualizar");
  }

  // Agregar el ID al final
  values.push(id);
  
  const query = `UPDATE Administrador SET ${fields.join(', ')} WHERE idadmin=$${paramIndex} RETURNING *`;
  
  console.log("🔍 Query construida:", query);
  console.log("🔍 Valores:", values);

  const result = await pool.query(query, values);

  if (result.rows.length === 0) {
    console.log("❌ Admin no encontrado para actualizar");
    return null;
  }

  console.log("✅ Admin actualizado exitosamente");
  return result.rows[0];
};

// Eliminar
export const deleteAdmin = async (id) => {
  const result = await pool.query("DELETE FROM Administrador WHERE idadmin=$1 RETURNING *", [id]);
  return result.rows[0];
};

// Actualizar solo la contraseña del admin
export const updateAdminPassword = async (id, hashedPassword) => {
  const result = await pool.query(
    "UPDATE Administrador SET contrasena=$1 WHERE idadmin=$2 RETURNING *",
    [hashedPassword, id]
  );
  return result.rows[0];
};
