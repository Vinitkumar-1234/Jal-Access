const pool = require('../config/db');

const createSchedule = async (schedule) => {
  const [result] = await pool.execute(
    `INSERT INTO water_schedules (tubewell_id, farmer_id, start_time, end_time, notes, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [schedule.tubewell_id, schedule.farmer_id, schedule.start_time, schedule.end_time, schedule.notes, schedule.created_by]
  );
  return result.insertId;
};

const getSchedules = async () => {
  const [rows] = await pool.execute(
    `SELECT s.*, f.first_name AS farmer_first_name, f.last_name AS farmer_last_name, t.name AS tubewell_name
     FROM water_schedules s
     JOIN farmers f ON s.farmer_id = f.id
     JOIN tubewells t ON s.tubewell_id = t.id
     ORDER BY s.start_time ASC`
  );
  return rows;
};

const deleteSchedule = async (id) => {
  await pool.execute('DELETE FROM water_schedules WHERE id = ?', [id]);
};

const findOverlap = async (tubewell_id, start_time, end_time) => {
  const [rows] = await pool.execute(
    `SELECT * FROM water_schedules WHERE tubewell_id = ?
     AND NOT (end_time <= ? OR start_time >= ?)`,
    [tubewell_id, start_time, end_time]
  );
  return rows.length > 0;
};

module.exports = { createSchedule, getSchedules, deleteSchedule, findOverlap };
