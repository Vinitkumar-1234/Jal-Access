const pool = require('../config/db');

const createPayment = async (payment) => {
  const [result] = await pool.execute(
    `INSERT INTO payments (farmer_id, amount, payment_date, status, created_by)
     VALUES (?, ?, ?, ?, ?)`,
    [payment.farmer_id, payment.amount, payment.payment_date, payment.status, payment.created_by]
  );
  return result.insertId;
};

const getPayments = async () => {
  const [rows] = await pool.execute(
    `SELECT p.*, f.first_name AS farmer_first_name, f.last_name AS farmer_last_name
     FROM payments p
     JOIN farmers f ON p.farmer_id = f.id
     ORDER BY p.payment_date DESC`
  );
  return rows;
};

module.exports = { createPayment, getPayments };
