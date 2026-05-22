const pool = require('../config/db');

const createFarmer = async (farmer) => {
  const sql = `INSERT INTO farmers (first_name, last_name, email, phone, village, tubewell_id, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)`;
  const [result] = await pool.execute(sql, [
    farmer.first_name,
    farmer.last_name,
    farmer.email,
    farmer.phone,
    farmer.village,
    farmer.tubewell_id || null,
    'active',
  ]);
  return result.insertId;
};

const getFarmers = async () => {
  const [rows] = await pool.execute(
    `SELECT f.*, t.name AS tubewell_name FROM farmers f
     LEFT JOIN tubewells t ON f.tubewell_id = t.id`
  );
  return rows;
};

const getFarmerById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM farmers WHERE id = ?', [id]);
  return rows[0];
};

const updateFarmer = async (id, farmer) => {
  await pool.execute(
    `UPDATE farmers SET first_name = ?, last_name = ?, email = ?, phone = ?, village = ?, tubewell_id = ? WHERE id = ?`,
    [farmer.first_name, farmer.last_name, farmer.email, farmer.phone, farmer.village, farmer.tubewell_id || null, id]
  );
};

const updateStatus = async (id, status) => {
  await pool.execute('UPDATE farmers SET status = ? WHERE id = ?', [status, id]);
};

module.exports = { createFarmer, getFarmers, getFarmerById, updateFarmer, updateStatus };
