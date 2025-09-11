import { pool } from "../config/database.js";

// Obtener todos los usuarios
export const getAllUsuarios = async () => {
  const result = await pool.query("SELECT * FROM Usuario");
  return result.rows;
};

// Obtener todos los clientes
export const getClientes = async () => {
  const result = await pool.query("SELECT * FROM Usuario WHERE tipoUsuario='cliente'");
  return result.rows;
};

// Obtener todos los administradores
export const getAdmins = async () => {
  const result = await pool.query("SELECT * FROM Usuario WHERE tipoUsuario='admin'");
  return result.rows;
};

// Obtener todos los Roots
export const getRoots = async () => {
  const result = await pool.query("SELECT * FROM Usuario WHERE tipoUsuario='root'");
  return result.rows;
};

// Obtener usuario por ID
export const getUsuarioById = async (id) => {
  const result = await pool.query("SELECT * FROM Usuario WHERE idUsuario=$1", [id]);
  return result.rows[0];
};

// Crear usuario
export const createUsuario = async (nombre, apellido, correo, contraseña, fechaNacimiento, genero, tipoUsuario = "cliente") => {
  const result = await pool.query(
    `INSERT INTO Usuario (nombre, apellido, correo, contraseña, fechaNacimiento, genero, tipoUsuario) 
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [nombre, apellido, correo, contraseña, fechaNacimiento, genero, tipoUsuario]
  );
  return result.rows[0];
};

// Actualizar usuario
export const updateUsuario = async (id, nombre, apellido, correo, genero, tipoUsuario, activo) => {
  const result = await pool.query(
    `UPDATE Usuario 
     SET nombre=$1, apellido=$2, correo=$3, genero=$4, tipoUsuario=$5, activo=$6
     WHERE idUsuario=$7 RETURNING *`,
    [nombre, apellido, correo, genero, tipoUsuario, activo, id]
  );
  return result.rows[0];
};

// Eliminar usuario
export const deleteUsuario = async (id) => {
  const result = await pool.query("DELETE FROM Usuario WHERE idUsuario=$1 RETURNING *", [id]);
  return result.rows[0];
};

