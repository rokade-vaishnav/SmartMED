const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const Appointment = require('../models/Appointment');
const { createNotification } = require('../utils/notify');

// @route POST /api/payments/create-intent
exports.createPaymentIntent = async (req, res) => {
  try {
    const { appointmentId, amount, currency = 'inr' } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100,  // paise
      currency,
      metadata: { appointmentId, userId: String(req.user._id) }
    });

    const payment = await Payment.create({
      patient: req.user._id, appointment: appointmentId,
      amount, currency: currency.toUpperCase(),
      method: 'stripe', stripePaymentIntentId: paymentIntent.id
    });

    res.json({ success: true, clientSecret: paymentIntent.client_secret, paymentId: payment._id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/payments/confirm
exports.confirmPayment = async (req, res) => {
  try {
    const { paymentId, transactionId } = req.body;
    const payment = await Payment.findByIdAndUpdate(
      paymentId, { status: 'completed', transactionId }, { new: true }
    );

    if (payment.appointment) {
      await Appointment.findByIdAndUpdate(payment.appointment, { status: 'confirmed' });
    }

    await createNotification({
      recipient: req.user._id, type: 'payment-success',
      title: 'Payment Successful',
      message: `Payment of ₹${payment.amount} confirmed.`
    });

    res.json({ success: true, data: payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/payments/history
exports.getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ patient: req.user._id })
      .populate('appointment', 'date timeSlot doctor')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/payments/:id/refund
exports.refundPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment || payment.status !== 'completed')
      return res.status(400).json({ success: false, message: 'Payment not eligible for refund' });

    if (payment.stripePaymentIntentId) {
      await stripe.refunds.create({ payment_intent: payment.stripePaymentIntentId });
    }

    payment.status = 'refunded';
    payment.refundAmount = req.body.amount || payment.amount;
    payment.refundReason = req.body.reason;
    payment.refundedAt = new Date();
    await payment.save();

    res.json({ success: true, data: payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
