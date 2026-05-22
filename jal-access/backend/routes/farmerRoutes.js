const express = require('express');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validate');
const farmerController = require('../controllers/farmerController');
const Joi = require('joi');

const router = express.Router();

const farmerSchema = Joi.object({
  first_name: Joi.string().max(100).required(),
  last_name: Joi.string().max(100).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().max(20).required(),
  village: Joi.string().max(120).required(),
  tubewell_id: Joi.number().integer().allow(null),
});

router.post('/', authenticate, authorize('Admin'), validateBody(farmerSchema), farmerController.createFarmer);
router.get('/', authenticate, authorize('Admin','TubewellOwner'), farmerController.getFarmers);
router.put('/:id', authenticate, authorize('Admin'), validateBody(farmerSchema), farmerController.updateFarmer);
router.patch('/:id/status', authenticate, authorize('Admin'), farmerController.changeFarmerStatus);

module.exports = router;
