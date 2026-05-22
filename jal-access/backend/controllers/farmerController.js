const farmerModel = require('../models/farmerModel');
const auditModel = require('../models/auditModel');

const createFarmer = async (req, res, next) => {
  try {
    const id = await farmerModel.createFarmer(req.body);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'create_farmer', action_details: `Farmer ${id} created`, ip_address: req.ip });
    res.status(201).json({ message: 'Farmer registered successfully', id });
  } catch (error) {
    next(error);
  }
};

const getFarmers = async (req, res, next) => {
  try {
    const farmers = await farmerModel.getFarmers();
    res.json({ farmers });
  } catch (error) {
    next(error);
  }
};

const updateFarmer = async (req, res, next) => {
  try {
    await farmerModel.updateFarmer(req.params.id, req.body);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'update_farmer', action_details: `Farmer ${req.params.id} updated`, ip_address: req.ip });
    res.json({ message: 'Farmer updated successfully' });
  } catch (error) {
    next(error);
  }
};

const changeFarmerStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'blocked'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }
    await farmerModel.updateStatus(req.params.id, status);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'status_change', action_details: `Farmer ${req.params.id} status set to ${status}`, ip_address: req.ip });
    res.json({ message: `Farmer status updated to ${status}` });
  } catch (error) {
    next(error);
  }
};

module.exports = { createFarmer, getFarmers, updateFarmer, changeFarmerStatus };
