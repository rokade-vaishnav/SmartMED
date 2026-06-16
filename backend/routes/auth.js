// routes/auth.js
const express = require('express');
const r = express.Router();
const { register, login, verifyOTP, forgotPassword, resetPassword, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
r.post('/register', register);
r.post('/login', login);
r.post('/verify-otp', verifyOTP);
r.post('/forgot-password', forgotPassword);
r.put('/reset-password/:token', resetPassword);
r.get('/me', protect, getMe);
module.exports = r;
