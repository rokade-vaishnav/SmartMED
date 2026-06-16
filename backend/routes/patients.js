const express = require('express');
const { protect } = require('../middleware/auth');
const Patient = require('../models/Patient');
const r = express.Router();
r.use(protect);

r.get('/profile', async (req, res) => {
  try {
    const profile = await Patient.findOne({ user: req.user._id }).populate('user', 'name email phone avatar');
    res.json({ success: true, data: profile });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

r.put('/profile', async (req, res) => {
  try {
    const { dateOfBirth, gender, bloodGroup, allergies, chronicConditions, emergencyContact, insurance, height, weight } = req.body;
    const patient = await Patient.findOneAndUpdate(
      { user: req.user._id },
      { dateOfBirth, gender, bloodGroup, allergies, chronicConditions, emergencyContact, insurance, height, weight },
      { new: true, upsert: true }
    );
    res.json({ success: true, data: patient });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

r.post('/vitals', async (req, res) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id });
    patient.vitalsHistory.push(req.body);
    await patient.save();
    res.json({ success: true, data: patient.vitalsHistory });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = r;
