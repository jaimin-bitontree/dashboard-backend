const express = require('express');
const {
  signupSchema,
  loginSchema,
  resetPasswordSchema,
  updateProfileSchema,
  checkEmail,
  forgotPasswordSchema,
} = require('../utils/validation.schema');
const validateSignup = (req, res, next) => {
  const result = signupSchema.safeParse(req.body);
  console.log(result);

  if (!result.success) {
    console.log(result);
    return res.status(400).json({
      error: result.error.issues[0].message,
    });
  }
  next();
};
const validateLogin = (req, res, next) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    console.log(result);
    return res.status(400).json({
      error: result.error.issues[0].message,
    });
  }
  next();
};
const validateResetPassword = (req, res, next) => {
  const result = resetPasswordSchema.safeParse(req.body);
  if (!result.success) {
    console.log(result);
    return res.status(400).json({
      error: result.error.issues[0].message,
    });
  }
  next();
};

const validateUpdate = (req, res, next) => {
  const result = updateProfileSchema.safeParse(req.body);
  if (!result.success) {
    console.log(result);
    return res.status(400).json({
      error: result.error.issues[0].message,
    });
  }
  next();
};
const validateEmail = (req, res, next) => {
  const result = checkEmail.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: result.error.issues[0].message,
    });
  }
  next();
};
const validateForgotPassword = (req, res, next) => {
  const result = forgotPasswordSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: result.error.issues[0].message,
    });
  }
  next();
};
module.exports = {
  validateSignup,
  validateLogin,
  validateResetPassword,
  validateUpdate,
  validateEmail,
  validateForgotPassword,
};
