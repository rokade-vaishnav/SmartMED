const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  dosage:    { type: String, required: true },   // e.g. "500mg"
  frequency: { type: String, required: true },   // e.g. "3 times a day"
  duration:  { type: String, required: true },   // e.g. "7 days"
  instructions: { type: String },                // "after meals"
  reminderTimes: [String],                       // ["08:00","14:00","20:00"]
});

const prescriptionSchema = new mongoose.Schema({
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  patient:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  medicines:   [medicineSchema],
  diagnosis:   { type: String },
  notes:       { type: String },
  validUntil:  { type: Date },
  isActive:    { type: Boolean, default: true },
  sharedWithPharmacy: { type: Boolean, default: false },
  pharmacyId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  pdfUrl:      { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Prescription', prescriptionSchema);
