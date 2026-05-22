const scheduleModel = require('../models/scheduleModel');
const auditModel = require('../models/auditModel');

const createSchedule = async (req, res, next) => {
  try {
    const { start_time, end_time, tubewell_id, farmer_id } = req.body;
    if (new Date(end_time) <= new Date(start_time)) {
      return res.status(400).json({ error: 'End time must be later than start time' });
    }
    const overlap = await scheduleModel.findOverlap(tubewell_id, start_time, end_time);
    if (overlap) {
      return res.status(409).json({ error: 'Schedule overlaps existing slot for this tubewell' });
    }
    const id = await scheduleModel.createSchedule({ ...req.body, created_by: req.user.id });
    await auditModel.logAction({ user_id: req.user.id, action_type: 'create_schedule', action_details: `Schedule ${id} created`, ip_address: req.ip });
    res.status(201).json({ message: 'Schedule created successfully', id });
  } catch (error) {
    next(error);
  }
};

const getSchedules = async (req, res, next) => {
  try {
    const schedules = await scheduleModel.getSchedules();
    res.json({ schedules });
  } catch (error) {
    next(error);
  }
};

const deleteSchedule = async (req, res, next) => {
  try {
    await scheduleModel.deleteSchedule(req.params.id);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'delete_schedule', action_details: `Schedule ${req.params.id} deleted`, ip_address: req.ip });
    res.json({ message: 'Schedule cancelled successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createSchedule, getSchedules, deleteSchedule };
