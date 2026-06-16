// payments
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const pc = require('../controllers/paymentController');
const pr = express.Router();
pr.use(protect);
pr.post('/create-intent', pc.createPaymentIntent);
pr.post('/confirm', pc.confirmPayment);
pr.get('/history', pc.getPaymentHistory);
pr.post('/:id/refund', authorize('admin'), pc.refundPayment);
module.exports = pr;
