const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  patient:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointment:   { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  amount:        { type: Number, required: true },
  currency:      { type: String, default: 'INR' },
  status:        { type: String, enum: ['pending','completed','failed','refunded'], default: 'pending' },
  method:        { type: String, enum: ['stripe','razorpay','cash','insurance'] },
  transactionId: { type: String },
  stripePaymentIntentId: { type: String },
  invoiceUrl:    { type: String },
  description:   { type: String },
  refundAmount:  { type: Number, default: 0 },
  refundReason:  { type: String },
  refundedAt:    { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
