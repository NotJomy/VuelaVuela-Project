import pool from "../database.js";

// Obtener todos los vuelos
export const getVuelos = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM Vuelo");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener vuelo por id
export const getVueloById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM Vuelo WHERE idVuelo = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Vuelo no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear vuelo
export const createVuelo = async (req, res) => {
  try {
    const { codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, asientosTotales, asientosDisponibles, aerolinea } = req.body;

    const result = await pool.query(
      `INSERT INTO Vuelo (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, asientosTotales, asientosDisponibles, aerolinea)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, asientosTotales, asientosDisponibles, aerolinea]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar vuelo
export const updateVuelo = async (req, res) => {
  try {
    const { id } = req.params;
    const { destino, estado } = req.body;

    const result = await pool.query(
      `UPDATE Vuelo SET destino=$1, estado=$2 WHERE idVuelo=$3 RETURNING *`,
      [destino, estado, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Vuelo no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar vuelo
export const deleteVuelo = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM Vuelo WHERE idVuelo=$1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Vuelo no encontrado" });
    }
    res.json({ message: "Vuelo eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
