const express = require('express');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validate');
const paymentController = require('../controllers/paymentController');
const Joi = require('joi');

const router = express.Router();

const paymentSchema = Joi.object({
  farmer_id: Joi.number().integer().required(),
  amount: Joi.number().precision(2).positive().required(),
  payment_date: Joi.date().required(),
  status: Joi.string().valid('pending','paid','overdue').required(),
});

router.post('/', authenticate, authorize('Admin','TubewellOwner','Farmer'), validateBody(paymentSchema), paymentController.createPayment);
router.get('/', authenticate, paymentController.getPayments);

module.exports = router;
