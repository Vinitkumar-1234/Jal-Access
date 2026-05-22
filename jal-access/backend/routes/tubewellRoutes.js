const express = require('express');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validate');
const tubewellController = require('../controllers/tubewellController');
const Joi = require('joi');

const router = express.Router();

const tubewellSchema = Joi.object({
  name: Joi.string().max(150).required(),
  location: Joi.string().max(200).required(),
  capacity_liters: Joi.number().integer().positive().required(),
  status: Joi.string().valid('active','maintenance').required(),
});

router.post('/', authenticate, authorize('Admin','TubewellOwner'), validateBody(tubewellSchema), tubewellController.createTubewell);
router.get('/', authenticate, tubewellController.getTubewells);
router.put('/:id', authenticate, authorize('Admin','TubewellOwner'), validateBody(tubewellSchema), tubewellController.updateTubewell);
router.patch('/:id/status', authenticate, authorize('Admin','TubewellOwner'), tubewellController.changeTubewellStatus);

module.exports = router;
