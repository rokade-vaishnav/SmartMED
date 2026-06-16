const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:      { type: String, enum: [
    'appointment-reminder','appointment-confirmed','appointment-cancelled',
    'medicine-reminder','prescription-ready','payment-success','payment-failed',
    'new-message','emergency','lab-report-ready','general'
  ], required: true },
  title:     { type: String, required: true },
  message:   { type: String, required: true },
  isRead:    { type: Boolean, default: false },
  data:      { type: mongoose.Schema.Types.Mixed },   // extra context
  channel:   [{ type: String, enum: ['in-app','email','sms','push'] }],
}, { timestamps: true });

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
