const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date:         { type: Date, required: true },
  timeSlot:     { type: String, required: true },   // e.g. "10:00 AM"
  type:         { type: String, enum: ['in-person', 'video', 'audio'], default: 'in-person' },
  status:       { type: String, enum: ['pending','confirmed','completed','cancelled','no-show'], default: 'pending' },
  symptoms:     { type: String },
  notes:        { type: String },                   // doctor notes
  fee:          { type: Number },
  roomId:       { type: String },                   // for video consultations
  cancellationReason: { type: String },
  reminderSent: { type: Boolean, default: false },
  followUpDate: { type: Date },
}, { timestamps: true });

appointmentSchema.index({ patient: 1, date: -1 });
appointmentSchema.index({ doctor: 1, date: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
