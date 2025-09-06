import pool from "../database.js";

// Obtener todos los usuarios
export const getUsuarios = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM Usuario");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener usuario por id
export const getUsuarioById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM Usuario WHERE idUsuario = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear usuario
export const createUsuario = async (req, res) => {
  try {
    const { nombre, apellido, correo, contraseña, fechaNacimiento, genero, tipoUsuario } = req.body;
    const result = await pool.query(
      `INSERT INTO Usuario (nombre, apellido, correo, contraseña, fechaNacimiento, genero, tipoUsuario)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [nombre, apellido, correo, contraseña, fechaNacimiento, genero, tipoUsuario]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar usuario
export const updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, apellido, correo } = req.body;

    const result = await pool.query(
      `UPDATE Usuario SET nombre=$1, apellido=$2, correo=$3 WHERE idUsuario=$4 RETURNING *`,
      [nombre, apellido, correo, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar usuario
export const deleteUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM Usuario WHERE idUsuario=$1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.json({ message: "Usuario eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
