const requestModel = require('../models/requestModel');
const auditModel = require('../models/auditModel');

const createRequest = async (req, res, next) => {
  try {
    const id = await requestModel.createRequest(req.body);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'create_request', action_details: `Access request ${id} created`, ip_address: req.ip });
    res.status(201).json({ message: 'Access request submitted', id });
  } catch (error) {
    next(error);
  }
};

const updateRequest = async (req, res, next) => {
  try {
    const { status, owner_notes } = req.body;
    await requestModel.updateRequest(req.params.id, status, owner_notes);
    await auditModel.logAction({ user_id: req.user.id, action_type: 'update_request', action_details: `Request ${req.params.id} ${status}`, ip_address: req.ip });
    res.json({ message: `Request ${status}` });
  } catch (error) {
    next(error);
  }
};

const getRequests = async (req, res, next) => {
  try {
    const requests = await requestModel.getRequests();
    res.json({ requests });
  } catch (error) {
    next(error);
  }
};

module.exports = { createRequest, updateRequest, getRequests };
