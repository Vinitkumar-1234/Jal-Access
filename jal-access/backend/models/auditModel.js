const pool = require('../config/db');

const logAction = async (action) => {
  await pool.execute(
    `INSERT INTO audit_log (user_id, action_type, action_details, ip_address)
     VALUES (?, ?, ?, ?)`,
    [action.user_id, action.action_type, action.action_details, action.ip_address || null]
  );
};

module.exports = { logAction };
