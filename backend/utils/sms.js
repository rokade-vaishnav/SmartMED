// sms.js
const twilio = require('twilio');

exports.sendSMS = async ({ to, body }) => {
  try {
    if (!process.env.TWILIO_ACCOUNT_SID) return;
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    await client.messages.create({ body, from: process.env.TWILIO_PHONE_NUMBER, to });
  } catch (err) {
    console.error('SMS error:', err.message);
  }
};
