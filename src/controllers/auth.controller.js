const express = require('express');
const { success, date } = require('zod');
const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
require('dotenv').config();
exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await pool.query('select * from users where email=$1', [
      email,
    ]);
    if (user.rows.length > 0) {
      return res
        .status(400)
        .json({ message: 'Account already exists. Try logging in instead.', success: false });
    }
    const password_hash = await bcrypt.hash(password, 10);
    await pool.query(
      'insert into users (name,email,password) values($1,$2,$3)',
      [name, email, password_hash]
    );
    return res
      .status(201)
      .json({ message: 'User created successfully.', success: true });
  } catch (error) {
    console.log('signup error: ', error);
    return res
      .status(400)
      .json({ message: 'Registration failed. Please try again.', success: false });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const emailLower = email.toLowerCase();

    const isExit = await pool.query('select * from users where email=$1', [
      emailLower,
    ]);
    if (isExit.rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    const user = isExit.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'The password you entered is incorrect.',
      });
    }
    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, {
      expiresIn: '30m',
    });
    return res.status(200).json({
      message: 'Login successfull',
      success: true,
      token,
      payload,
    });
  } catch (error) {
    console.log('login error :', error);
    return res.status(500).json({ message: 'error :', error });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id;
    // check user exits or not
    const result = await pool.query('select password from users where id=$1', [
      userId,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'User not found.',
        success: false,
      });
    }
    // get user row from result object
    const user = result.rows[0];
    // check old password is match or not
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'old password did not match try again',
        success: false,
      });
    }
    // hashed new password
    const hashPassword = await bcrypt.hash(newPassword, 10);
    // save new passsword to the user data
    await pool.query('update users set password=$1 where id=$2', [
      hashPassword,
      userId,
    ]);
    return res.status(200).json({
      message: 'password update successfully',
      success: true,
    });
  } catch (error) {
    console.log('reset passwrod error : ', error);
    return res.status(500).json({
      message: 'internal server error while reseting password',
      success: false,
    });
  }
};

exports.requestForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const result = await pool.query(
      'select id,reset_version from users where email=$1',
      [email.toLowerCase()]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'User not found signup first',
        success: false,
      });
    }
    const user = result.rows[0];
    const payload = {
      userId: user.id,
      createdAt: Date.now(),
      resetVersion: user.reset_version,
    };

    const resetToken = jwt.sign(payload, process.env.RESET_PASSWORD_SECRET, {
      expiresIn: '15m',
    });
    // console.log(resetToken);

    // const resetUrl = `http://localhost:5173/forgot-password/${resetToken}`;
    const resetUrl = `${process.env.FRONTEND_URL}/forgot-password/${resetToken}`;

    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: process.env.ETHEREAL_USER,
        pass: process.env.ETHEREAL_PASS,
      },
    });
    const info = await transporter.sendMail({
      from: '"Dashboard App" <no-reply@dashboard.com>',
      to: email,
      subject: 'Reset your password',
      html: `
        <h3>Password Reset</h3>
        <p>Click the link below:</p>
        <a href="${resetUrl}">Reset Password</a>
      `,
    });
    console.log('Email preview:', nodemailer.getTestMessageUrl(info));
    return res.status(200).json({
      message: 'We’ve sent you an email.',
      success: true,
    });
  } catch (error) {
    console.log('error in sending email', error);
    return res.status(500).json({
      message: 'Failed to send email. Please try again.',
      success: false,
    });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token) {
      return res.status(404).json({
        message: 'Access token not found.',
        success: false,
      });
    }
    const decode = jwt.verify(token, process.env.RESET_PASSWORD_SECRET);
    const { userId, createdAt, resetVersion } = decode;
    const FIFTEEN_MIN = 15 * 60 * 1000;
    if (Date.now() - createdAt > FIFTEEN_MIN) {
      return res.status(400).json({
        message: 'Reset token Expired',
        success: false,
      });
    }
    const userResult = await pool.query(
      'select password from users where id=$1',
      [userId]
    );
    if (userResult.rowCount === 0) {
      return res.status(400).json({
        message: 'User not found',
        success: false,
      });
    }
    const isSamePassword = await bcrypt.compare(
      newPassword,
      userResult.rows[0].password
    );
    if (isSamePassword) {
      return res.status(400).json({
        message: 'New password cannot be the same as the old password',
      });
    }
    const hashPassword = await bcrypt.hash(newPassword, 10);
    const result = await pool.query(
      ` update users set password=$1 , reset_version=reset_version+1 where id=$2 and reset_version=$3`,
      [hashPassword, userId, resetVersion]
    );
    if (result.rowCount === 0) {
      return res.status(403).json({
        message: 'Reset token already used please try agian',
      });
    }
    return res.status(200).json({
      message: 'password reset successfully',
      success: true,
    });
  } catch (error) {
    console.log('error while reset password :', error);

    return res.status(400).json({
      message: 'Invalid or expired  reset token',
    });
  }
};
