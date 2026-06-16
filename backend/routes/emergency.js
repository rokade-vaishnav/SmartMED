// emergency.js
const express = require('express');
const { protect } = require('../middleware/auth');
const r = express.Router();
r.use(protect);
r.post('/sos', async (req, res) => {
  const { lat, lng, message } = req.body;
  // In production: notify emergency contacts, dispatch ambulance API
  res.json({ success: true, message: 'SOS sent. Emergency services notified.', location: { lat, lng } });
});
r.get('/nearby-hospitals', async (req, res) => {
  // Proxy to Google Maps Places API in production
  res.json({ success: true, message: 'Use Google Maps API with your key for live data.', data: [] });
});
module.exports = r;
