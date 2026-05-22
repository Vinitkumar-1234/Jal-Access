const pool = require('../config/db');

const dashboardMetrics = async (req, res, next) => {
  try {
    const [totals] = await pool.execute(`
      SELECT
        (SELECT COUNT(*) FROM farmers WHERE status = 'active') AS total_farmers,
        (SELECT COUNT(*) FROM water_schedules WHERE start_time >= CURDATE()) AS active_schedules,
        (SELECT COALESCE(SUM(liters_consumed),0) FROM usage_logs WHERE DATE(start_time) = CURDATE()) AS water_consumed,
        (SELECT COALESCE(SUM(amount),0) FROM payments WHERE status = 'paid') AS revenue_collected
    `);
    res.json({ metrics: totals[0] || {} });
  } catch (error) {
    next(error);
  }
};

const dailyUsageReport = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`
      SELECT DATE(start_time) AS day, SUM(liters_consumed) AS total_liters, COUNT(*) AS sessions
      FROM usage_logs
      GROUP BY DATE(start_time)
      ORDER BY DATE(start_time) DESC
      LIMIT 30
    `);
    res.json({ report: rows });
  } catch (error) {
    next(error);
  }
};

const farmerSummary = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`
      SELECT f.id, f.first_name, f.last_name, COUNT(u.id) AS sessions, SUM(u.liters_consumed) AS liters_consumed
      FROM farmers f
      LEFT JOIN usage_logs u ON u.farmer_id = f.id
      GROUP BY f.id
      ORDER BY liters_consumed DESC
      LIMIT 50
    `);
    res.json({ summary: rows });
  } catch (error) {
    next(error);
  }
};

const paymentSummary = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`
      SELECT status, COUNT(*) AS count, SUM(amount) AS total_amount
      FROM payments
      GROUP BY status
    `);
    res.json({ summary: rows });
  } catch (error) {
    next(error);
  }
};

const pendingApprovals = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`
      SELECT r.id, f.first_name, f.last_name, t.name AS tubewell_name, r.requested_date, r.status
      FROM access_requests r
      JOIN farmers f ON r.farmer_id = f.id
      JOIN tubewells t ON r.tubewell_id = t.id
      WHERE r.status = 'pending'
      ORDER BY r.requested_date ASC
    `);
    res.json({ pending: rows });
  } catch (error) {
    next(error);
  }
};

module.exports = { dashboardMetrics, dailyUsageReport, farmerSummary, paymentSummary, pendingApprovals };
