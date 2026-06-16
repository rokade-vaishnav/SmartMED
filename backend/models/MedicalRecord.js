const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  patient:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  uploadedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true },
  type:        { type: String, enum: ['lab-report','xray','scan','prescription','discharge','vaccination','other'], required: true },
  fileUrl:     { type: String, required: true },
  publicId:    { type: String },                 // Cloudinary public_id
  fileType:    { type: String },                 // pdf, jpg, png, etc.
  fileSize:    { type: Number },                 // bytes
  date:        { type: Date, default: Date.now },
  notes:       { type: String },
  doctor:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isShared:    { type: Boolean, default: false },
  tags:        [String],
}, { timestamps: true });

medicalRecordSchema.index({ patient: 1, type: 1, date: -1 });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
