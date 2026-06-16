const express = require('express');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Patient = require('../models/Patient');
const r = express.Router();
r.use(protect);

r.put('/profile', async (req, res) => {
  try {
    const { name, phone, address, avatar } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, phone, address, avatar }, { new: true });
    res.json({ success: true, data: user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = r;
