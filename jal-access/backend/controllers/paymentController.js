const paymentModel = require('../models/paymentModel');
const auditModel = require('../models/auditModel');

const createPayment = async (req, res, next) => {
  try {
    const id = await paymentModel.createPayment({ ...req.body, created_by: req.user.id });
    await auditModel.logAction({ user_id: req.user.id, action_type: 'create_payment', action_details: `Payment ${id} created`, ip_address: req.ip });
    res.status(201).json({ message: 'Payment recorded successfully', id });
  } catch (error) {
    next(error);
  }
};

const getPayments = async (req, res, next) => {
  try {
    const payments = await paymentModel.getPayments();
    res.json({ payments });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPayment, getPayments };
