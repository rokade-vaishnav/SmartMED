const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  day:       { type: String, enum: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], required: true },
  startTime: { type: String, required: true },
  endTime:   { type: String, required: true },
  isAvailable: { type: Boolean, default: true }
});

const doctorSchema = new mongoose.Schema({
  user:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  specialization: { type: String, required: true },
  qualifications: [String],
  experience:     { type: Number, default: 0 },        // years
  hospital:       { type: String },
  department:     { type: String },
  licenseNumber:  { type: String, required: true },
  consultationFee: { type: Number, default: 500 },
  slots:          [slotSchema],
  rating:         { type: Number, default: 0, min: 0, max: 5 },
  reviewCount:    { type: Number, default: 0 },
  bio:            { type: String },
  languages:      [String],
  isAvailableNow: { type: Boolean, default: false },
  totalPatients:  { type: Number, default: 0 },
}, { timestamps: true });

doctorSchema.index({ specialization: 'text', hospital: 'text' });

module.exports = mongoose.model('Doctor', doctorSchema);
