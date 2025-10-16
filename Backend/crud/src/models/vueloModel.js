import pool from "../database.js";

export const getAllVuelos = async () => {
  const result = await pool.query("SELECT * FROM Vuelo");
  return result.rows;
};

export const getVueloById = async (id) => {
  const result = await pool.query("SELECT * FROM Vuelo WHERE idVuelo=$1", [id]);
  return result.rows[0];
};

export const createVuelo = async (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientosTotales, asientosDisponibles, aerolinea) => {
  const result = await pool.query(
    `INSERT INTO Vuelo (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientosTotales, asientosDisponibles, aerolinea) 
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
    [codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientosTotales, asientosDisponibles, aerolinea]
  );
  return result.rows[0];
};

export const updateVuelo = async (id, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosTotales, asientosDisponibles, aerolinea) => {
  const result = await pool.query(
    `UPDATE Vuelo 
     SET origen=$1, destino=$2, fechaSalida=$3, horaSalida=$4, fechaLlegada=$5, horaLlegada=$6, duracion=$7, costo=$8, tipo=$9, estado=$10, asientosTotales=$11, asientosDisponibles=$12, aerolinea=$13
     WHERE idVuelo=$14 RETURNING *`,
    [origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosTotales, asientosDisponibles, aerolinea, id]
  );
  return result.rows[0];
};

export const deleteVuelo = async (id) => {
  const result = await pool.query("DELETE FROM Vuelo WHERE idVuelo=$1 RETURNING *", [id]);
  return result.rows[0];
};

export const searchVuelos = async (origen, destino, fechaSalida) => {
  const result = await pool.query(
    `SELECT * FROM Vuelo 
     WHERE LOWER(TRANSLATE(origen, 'áéíóúñ', 'aeioun')) = LOWER(TRANSLATE($1, 'áéíóúñ', 'aeioun'))
     AND LOWER(TRANSLATE(destino, 'áéíóúñ', 'aeioun')) = LOWER(TRANSLATE($2, 'áéíóúñ', 'aeioun'))
     AND fechaSalida = $3 
     AND estado = 'disponible'
     AND asientosDisponibles > 0
     ORDER BY horaSalida ASC`,
    [origen, destino, fechaSalida]
  );
  return result.rows;
};
