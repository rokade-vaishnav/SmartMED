const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role:     { type: String, enum: ['patient', 'doctor', 'admin', 'pharmacist'], default: 'patient' },
  phone:    { type: String },
  avatar:   { type: String, default: '' },
  address: {
    street: String, city: String, state: String, zip: String, country: { type: String, default: 'India' }
  },
  isVerified:  { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  otp:         { type: String, select: false },
  otpExpires:  { type: Date, select: false },
  resetPasswordToken:   { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false },
  lastLogin:   { type: Date },
  fcmToken:    { type: String },           // for push notifications
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.otp;
  delete obj.otpExpires;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
