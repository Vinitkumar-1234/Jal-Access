const pool = require('../config/db');

const findUserByEmail = async (email) => {
  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

const findUserById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0];
};

const updatePassword = async (userId, hashedPassword) => {
  await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);
};

module.exports = { findUserByEmail, findUserById, updatePassword };
