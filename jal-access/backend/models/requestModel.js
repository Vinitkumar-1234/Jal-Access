const pool = require('../config/db');

const createRequest = async (request) => {
  const [result] = await pool.execute(
    `INSERT INTO access_requests (farmer_id, tubewell_id, requested_date, status, notes)
     VALUES (?, ?, ?, 'pending', ?)`,
    [request.farmer_id, request.tubewell_id, request.requested_date, request.notes]
  );
  return result.insertId;
};

const updateRequest = async (id, status, owner_notes) => {
  await pool.execute('UPDATE access_requests SET status = ?, owner_notes = ? WHERE id = ?', [status, owner_notes, id]);
};

const getRequests = async () => {
  const [rows] = await pool.execute(
    `SELECT r.*, f.first_name AS farmer_first_name, f.last_name AS farmer_last_name, t.name AS tubewell_name
     FROM access_requests r
     LEFT JOIN farmers f ON r.farmer_id = f.id
     LEFT JOIN tubewells t ON r.tubewell_id = t.id
     ORDER BY r.created_at DESC`
  );
  return rows;
};

module.exports = { createRequest, updateRequest, getRequests };
