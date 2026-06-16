const Notification = require('../models/Notification');

exports.createNotification = async ({ recipient, type, title, message, data, channel = ['in-app'] }) => {
  try {
    await Notification.create({ recipient, type, title, message, data, channel });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};
