const express = require('express');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validate');
const requestController = require('../controllers/requestController');
const Joi = require('joi');

const router = express.Router();

const accessRequestSchema = Joi.object({
  farmer_id: Joi.number().integer().required(),
  tubewell_id: Joi.number().integer().required(),
  requested_date: Joi.date().required(),
  notes: Joi.string().max(250).allow(null, ''),
});

const decisionSchema = Joi.object({
  status: Joi.string().valid('approved','rejected').required(),
  owner_notes: Joi.string().max(250).allow(null, ''),
});

router.post('/', authenticate, authorize('Farmer'), validateBody(accessRequestSchema), requestController.createRequest);
router.patch('/:id', authenticate, authorize('Admin','TubewellOwner'), validateBody(decisionSchema), requestController.updateRequest);
router.get('/', authenticate, requestController.getRequests);

module.exports = router;
