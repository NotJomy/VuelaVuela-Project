const pool = require('../config/database');

const Vuelo = {
  // CREATE - Crear usuario
  async create(userData) {
    const { name, email, age } = userData;
    const query = `
      INSERT INTO users (name, email, age) 
      VALUES ($1, $2, $3) 
      RETURNING *
    `;
    const values = [name, email, age];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // READ ALL - Obtener todos los usuarios
  async getAll() {
    const result = await pool.query('SELECT * FROM users ORDER BY id ASC');
    return result.rows;
  },

  // READ ONE - Obtener usuario por ID
  async getById(id) {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0];
  },

  // UPDATE - Actualizar usuario
  async update(id, userData) {
    const { name, email, age } = userData;
    const query = `
      UPDATE users 
      SET name = $1, email = $2, age = $3, updated_at = NOW()
      WHERE id = $4 
      RETURNING *
    `;
    const values = [name, email, age, id];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // DELETE - Eliminar usuario
  async delete(id) {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
    return result.rows[0];
  }
};

module.exports = User;