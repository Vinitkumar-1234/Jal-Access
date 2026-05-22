const express = require('express');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validate');
const disputeController = require('../controllers/disputeController');
const Joi = require('joi');

const router = express.Router();

const disputeSchema = Joi.object({
  farmer_id: Joi.number().integer().required(),
  issue_type: Joi.string().valid('billing','access','usage','schedule').required(),
  description: Joi.string().max(500).required(),
});

const disputeUpdateSchema = Joi.object({
  status: Joi.string().valid('open','resolved','rejected').required(),
  resolution_notes: Joi.string().max(500).allow(null, ''),
});

router.post('/', authenticate, authorize('Farmer','Admin','TubewellOwner'), validateBody(disputeSchema), disputeController.createDispute);
router.patch('/:id', authenticate, authorize('Admin'), validateBody(disputeUpdateSchema), disputeController.updateDispute);
router.get('/', authenticate, disputeController.getDisputes);

module.exports = router;
