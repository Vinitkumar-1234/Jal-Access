const tubewellModel = require('../models/tubewellModel');
const auditModel = require('../models/auditModel');

const createTubewell = async (req, res, next) => {
  try {
    const id = await tubewellModel.createTubewell(req.body);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'create_tubewell', action_details: `Tubewell ${id} created`, ip_address: req.ip });
    res.status(201).json({ message: 'Tubewell added successfully', id });
  } catch (error) {
    next(error);
  }
};

const getTubewells = async (req, res, next) => {
  try {
    const tubewells = await tubewellModel.getTubewells();
    res.json({ tubewells });
  } catch (error) {
    next(error);
  }
};

const updateTubewell = async (req, res, next) => {
  try {
    await tubewellModel.updateTubewell(req.params.id, req.body);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'update_tubewell', action_details: `Tubewell ${req.params.id} updated`, ip_address: req.ip });
    res.json({ message: 'Tubewell details updated' });
  } catch (error) {
    next(error);
  }
};

const changeTubewellStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'maintenance'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }
    await tubewellModel.changeStatus(req.params.id, status);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'change_tubewell_status', action_details: `Tubewell ${req.params.id} set to ${status}`, ip_address: req.ip });
    res.json({ message: `Tubewell set to ${status}` });
  } catch (error) {
    next(error);
  }
};

module.exports = { createTubewell, getTubewells, updateTubewell, changeTubewellStatus };
