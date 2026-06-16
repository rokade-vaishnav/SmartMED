const mongoose = require('mongoose');

const vitalSchema = new mongoose.Schema({
  date:        { type: Date, default: Date.now },
  bloodPressure: String,
  heartRate:   Number,
  temperature: Number,
  weight:      Number,
  bloodSugar:  Number,
  oxygenLevel: Number,
});

const patientSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  dateOfBirth:  { type: Date },
  gender:       { type: String, enum: ['male','female','other'] },
  bloodGroup:   { type: String, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-','unknown'], default: 'unknown' },
  allergies:    [String],
  chronicConditions: [String],
  currentMedications: [String],
  emergencyContact: {
    name:         String,
    relationship: String,
    phone:        String,
  },
  insurance: {
    provider:   String,
    policyNo:   String,
    expiryDate: Date,
  },
  vitalsHistory: [vitalSchema],
  height:       Number,    // cm
  weight:       Number,    // kg
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);
