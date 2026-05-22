const express = require('express');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validate');
const usageController = require('../controllers/usageController');
const Joi = require('joi');

const router = express.Router();

const usageSchema = Joi.object({
  farmer_id: Joi.number().integer().required(),
  tubewell_id: Joi.number().integer().required(),
  start_time: Joi.date().required(),
  end_time: Joi.date().required(),
  liters_consumed: Joi.number().precision(2).positive().required(),
});

router.post('/', authenticate, authorize('Admin','TubewellOwner'), validateBody(usageSchema), usageController.createUsage);
router.get('/', authenticate, usageController.getUsageLogs);

module.exports = router;
