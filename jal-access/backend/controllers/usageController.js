const usageModel = require('../models/usageModel');
const auditModel = require('../models/auditModel');

const createUsage = async (req, res, next) => {
  try {
    const { start_time, end_time, liters_consumed } = req.body;
    if (new Date(end_time) <= new Date(start_time)) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }
    const id = await usageModel.createUsageLog({ ...req.body, created_by: req.user.id });
    await auditModel.logAction({ user_id: req.user.id, action_type: 'create_usage', action_details: `Usage log ${id} recorded`, ip_address: req.ip });
    res.status(201).json({ message: 'Usage session recorded', id });
  } catch (error) {
    next(error);
  }
};

const getUsageLogs = async (req, res, next) => {
  try {
    const logs = await usageModel.getUsageLogs();
    res.json({ logs });
  } catch (error) {
    next(error);
  }
};

module.exports = { createUsage, getUsageLogs };
