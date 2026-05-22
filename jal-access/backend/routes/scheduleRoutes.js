const express = require('express');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validate');
const scheduleController = require('../controllers/scheduleController');
const Joi = require('joi');

const router = express.Router();

const scheduleSchema = Joi.object({
  tubewell_id: Joi.number().integer().required(),
  farmer_id: Joi.number().integer().required(),
  start_time: Joi.date().required(),
  end_time: Joi.date().required(),
  notes: Joi.string().max(250).allow(null, ''),
});

router.post('/', authenticate, authorize('Admin','TubewellOwner'), validateBody(scheduleSchema), scheduleController.createSchedule);
router.get('/', authenticate, scheduleController.getSchedules);
router.delete('/:id', authenticate, authorize('Admin','TubewellOwner'), scheduleController.deleteSchedule);

module.exports = router;
