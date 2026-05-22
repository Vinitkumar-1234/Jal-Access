const pool = require('../config/db');

const createTubewell = async (tubewell) => {
  const [result] = await pool.execute(
    `INSERT INTO tubewells (name, location, capacity_liters, status) VALUES (?, ?, ?, ?)`,
    [tubewell.name, tubewell.location, tubewell.capacity_liters, tubewell.status]
  );
  return result.insertId;
};

const getTubewells = async () => {
  const [rows] = await pool.execute('SELECT * FROM tubewells');
  return rows;
};

const getTubewellById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM tubewells WHERE id = ?', [id]);
  return rows[0];
};

const updateTubewell = async (id, tubewell) => {
  await pool.execute(
    `UPDATE tubewells SET name = ?, location = ?, capacity_liters = ?, status = ? WHERE id = ?`,
    [tubewell.name, tubewell.location, tubewell.capacity_liters, tubewell.status, id]
  );
};

const changeStatus = async (id, status) => {
  await pool.execute('UPDATE tubewells SET status = ? WHERE id = ?', [status, id]);
};

module.exports = { createTubewell, getTubewells, getTubewellById, updateTubewell, changeStatus };
