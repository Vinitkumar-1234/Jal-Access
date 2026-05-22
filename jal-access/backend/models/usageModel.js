const pool = require('../config/db');

const createUsageLog = async (usage) => {
  const [result] = await pool.execute(
    `INSERT INTO usage_logs (farmer_id, tubewell_id, start_time, end_time, liters_consumed, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [usage.farmer_id, usage.tubewell_id, usage.start_time, usage.end_time, usage.liters_consumed, usage.created_by]
  );
  return result.insertId;
};

const getUsageLogs = async () => {
  const [rows] = await pool.execute(
    `SELECT u.*, f.first_name AS farmer_first_name, f.last_name AS farmer_last_name, t.name AS tubewell_name
     FROM usage_logs u
     JOIN farmers f ON u.farmer_id = f.id
     JOIN tubewells t ON u.tubewell_id = t.id
     ORDER BY u.start_time DESC`
  );
  return rows;
};

module.exports = { createUsageLog, getUsageLogs };
