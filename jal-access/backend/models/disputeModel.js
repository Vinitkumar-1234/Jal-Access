const pool = require('../config/db');

const createDispute = async (dispute) => {
  const [result] = await pool.execute(
    `INSERT INTO disputes (farmer_id, issue_type, description, status)
     VALUES (?, ?, ?, 'open')`,
    [dispute.farmer_id, dispute.issue_type, dispute.description]
  );
  return result.insertId;
};

const updateDispute = async (id, status, resolution_notes) => {
  await pool.execute('UPDATE disputes SET status = ?, resolution_notes = ? WHERE id = ?', [status, resolution_notes, id]);
};

const getDisputes = async () => {
  const [rows] = await pool.execute(
    `SELECT d.*, f.first_name AS farmer_first_name, f.last_name AS farmer_last_name
     FROM disputes d
     JOIN farmers f ON d.farmer_id = f.id
     ORDER BY d.created_at DESC`
  );
  return rows;
};

module.exports = { createDispute, updateDispute, getDisputes };
