const express = require('express');
const router = express.Router();

const {
  login,
  signup,
  resetPassword,
  requestForgotPassword,
  forgotPassword,
} = require('../controllers/auth.controller');
const {
  validateSignup,
  validateLogin,
  validateResetPassword,
  validateUpdate,
  validateEmail,
  validateForgotPassword,
} = require('../middlewares/AuthValidation');
const authMiddleware = require('../middlewares/Auth');
const { getProfile } = require('../controllers/getProfile.controller');
const { updateProfile } = require('../controllers/updateProfile.controller');
const { checkEmail } = require('../utils/validation.schema');
router.post('/login', validateLogin, login);
router.post('/signup', validateSignup, signup);
router.put(
  '/reset-password',
  authMiddleware,
  validateResetPassword,
  resetPassword
);
router.get('/details', authMiddleware, getProfile);
router.put('/profile', authMiddleware, validateUpdate, updateProfile);
router.post('/send-mail', validateEmail, requestForgotPassword);
router.put('/forgot-password', validateForgotPassword, forgotPassword);

module.exports = router;
