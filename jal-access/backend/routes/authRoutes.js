const express = require('express');
const { login, changePassword } = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validate');
const Joi = require('joi');

const router = express.Router();

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
});

router.post('/login', validateBody(loginSchema), login);
router.post('/change-password', authenticate, validateBody(changePasswordSchema), changePassword);

module.exports = router;
