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
    const result = await pool.query(
      "SELECT requiere_completar_perfil FROM Administrador WHERE idadmin = $1",
      [idadmin]
    );
    
    
    if (result.rows.length === 0) {
      return false;
    }
    
    const requiresCompletion = result.rows[0].requiere_completar_perfil === true;
    return requiresCompletion;
  } catch (error) {
    // Si la columna no existe, asumir que no requiere completar perfil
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
  const result = await pool.query("SELECT * FROM Administrador WHERE idadmin = $1", [id]);
  return result.rows[0];
};

// Obtener admin por usuario (para autenticación)
export const getAdminByUsuario = async (usuario) => {
  try {
    const result = await pool.query("SELECT * FROM Administrador WHERE usuario = $1", [usuario]);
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
  const result = await pool.query(query, values);

  if (result.rows.length === 0) {
    return null;
  }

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
