const disputeModel = require('../models/disputeModel');
const auditModel = require('../models/auditModel');

const createDispute = async (req, res, next) => {
  try {
    const id = await disputeModel.createDispute(req.body);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'create_dispute', action_details: `Dispute ${id} created`, ip_address: req.ip });
    res.status(201).json({ message: 'Dispute raised successfully', id });
  } catch (error) {
    next(error);
  }
};

const updateDispute = async (req, res, next) => {
  try {
    const { status, resolution_notes } = req.body;
    await disputeModel.updateDispute(req.params.id, status, resolution_notes);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'update_dispute', action_details: `Dispute ${req.params.id} ${status}`, ip_address: req.ip });
    res.json({ message: 'Dispute updated successfully' });
  } catch (error) {
    next(error);
  }
};

const getDisputes = async (req, res, next) => {
  try {
    const disputes = await disputeModel.getDisputes();
    res.json({ disputes });
  } catch (error) {
    next(error);
  }
};

module.exports = { createDispute, updateDispute, getDisputes };
