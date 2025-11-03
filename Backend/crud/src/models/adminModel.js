import pool from "../database.js";
import { executeQuery, executeTransaction } from "../utils/dbUtils.js";

// Crear admin - Usando transacción con una sola conexión
export const createAdmin = async (admin) => {
  let client = null;
  try {
    console.log('🔗 Obteniendo conexión para createAdmin...');
    client = await pool.connect();
    console.log('✅ Conexión obtenida para createAdmin');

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

    // Verificar si la columna existe usando la misma conexión
    try {
      await client.query(`
        DO $$
        BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                         WHERE table_name = 'administrador' AND column_name = 'requiere_completar_perfil') THEN
            ALTER TABLE Administrador ADD COLUMN requiere_completar_perfil BOOLEAN DEFAULT false;
          END IF;
        END $$;
      `);
    } catch (error) {
      console.log('⚠️ Error verificando/creando columna requiere_completar_perfil:', error.message);
    }

    const query = `INSERT INTO Administrador (
      cedula, usuario, nombre, apellido, correo, contrasena, fechaNacimiento, genero,
      direccionFacturacion, pais, estado, ciudad, imagen, requiere_completar_perfil
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`;

    const result = await client.query(query, [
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

    console.log(`✅ Admin ${usuario} creado exitosamente`);
    return result.rows[0];
  } catch (error) {
    console.error(`❌ Error creando admin ${admin.usuario}:`, error);
    throw error;
  } finally {
    if (client) {
      client.release();
      console.log('✅ Conexión liberada en createAdmin');
    }
  }
};

// Obtener todos
export const getAllAdmins = async () => {
  const result = await executeQuery("SELECT * FROM Administrador", [], 'getAllAdmins');
  return result.rows;
};

// Verificar si un admin requiere completar su perfil
export const requiresProfileCompletion = async (idadmin) => {
  try {
    const result = await executeQuery(
      "SELECT requiere_completar_perfil FROM Administrador WHERE idadmin = $1",
      [idadmin],
      `requiresProfileCompletion(${idadmin})`
    );
    
    if (result.rows.length === 0) {
      return false;
    }
    
    const requiresCompletion = result.rows[0].requiere_completar_perfil === true;
    return requiresCompletion;
  } catch (error) {
    // Si la columna no existe, asumir que no requiere completar perfil
    console.warn('⚠️ Error verificando completitud del perfil:', error.message);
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

  const result = await executeQuery(query, values, `completeAdminProfile(${idadmin})`);
  return result.rows[0];
};

// Obtener por ID
export const getAdminById = async (id) => {
  const result = await executeQuery("SELECT * FROM Administrador WHERE idadmin = $1", [id], `getAdminById(${id})`);
  return result.rows[0];
};

// Obtener admin por usuario (para autenticación)
export const getAdminByUsuario = async (usuario) => {
  try {
    const result = await executeQuery("SELECT * FROM Administrador WHERE usuario = $1", [usuario], `getAdminByUsuario(${usuario})`);
    return result.rows.length > 0 ? result.rows[0] : null;
  } catch (error) {
    console.error("Error en consulta getAdminByUsuario:", error);
    throw error;
  }
};

// Actualizar admin (parcial - solo campos proporcionados)
export const updateAdmin = async (id, admin) => {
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
    }
  }

  if (fields.length === 0) {
    throw new Error("No hay campos para actualizar");
  }

  // Agregar el ID al final
  values.push(id);
  
  const query = `UPDATE Administrador SET ${fields.join(', ')} WHERE idadmin=$${paramIndex} RETURNING *`;
  const result = await executeQuery(query, values, `updateAdmin(${id})`);

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0];
};

// Eliminar
export const deleteAdmin = async (id) => {
  const result = await executeQuery("DELETE FROM Administrador WHERE idadmin=$1 RETURNING *", [id], `deleteAdmin(${id})`);
  return result.rows[0];
};

// Actualizar solo la contraseña del admin
export const updateAdminPassword = async (id, hashedPassword) => {
  const result = await executeQuery(
    "UPDATE Administrador SET contrasena=$1 WHERE idadmin=$2 RETURNING *",
    [hashedPassword, id],
    `updateAdminPassword(${id})`
  );
  return result.rows[0];
};
