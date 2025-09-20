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
  } = admin;

  const query = `INSERT INTO Administrador (
    cedula, usuario, nombre, apellido, correo, contrasena, fechaNacimiento, genero,
    direccionFacturacion, pais, estado, ciudad, imagen
  ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`;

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
  ]);

  return result.rows[0];
};

// Obtener todos
export const getAllAdmins = async () => {
  const result = await pool.query("SELECT * FROM Administrador");
  return result.rows;
};

// Obtener por ID
export const getAdminById = async (id) => {
  const result = await pool.query("SELECT * FROM Administrador WHERE idAdmin = $1", [id]);
  return result.rows[0];
};

// Actualizar
export const updateAdmin = async (id, admin) => {
  const {
    cedula,
    usuario,
    nombre,
    apellido,
    correo,
    fechaNacimiento,
    genero,
    direccionFacturacion,
    pais,
    estado,
    ciudad,
    imagen,
  } = admin;

  const result = await pool.query(
    `UPDATE Administrador
     SET cedula=$1, usuario=$2, nombre=$3, apellido=$4, correo=$5, fechaNacimiento=$6, genero=$7,
         direccionFacturacion=$8, pais=$9, estado=$10, ciudad=$11, imagen=$12
     WHERE idAdmin=$13 RETURNING *`,
    [
      cedula,
      usuario,
      nombre,
      apellido,
      correo,
      fechaNacimiento,
      genero,
      direccionFacturacion,
      pais,
      estado,
      ciudad,
      imagen,
      id,
    ]
  );

  return result.rows[0];
};

// Eliminar
export const deleteAdmin = async (id) => {
  const result = await pool.query("DELETE FROM Administrador WHERE idAdmin=$1 RETURNING *", [id]);
  return result.rows[0];
};
