const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { createNotification } = require('../utils/notify');
const { v4: uuidv4 } = require('uuid');

// @route GET /api/appointments
exports.getAppointments = async (req, res) => {
  try {
    const { role, _id } = req.user;
    const { status, page = 1, limit = 10 } = req.query;

    let filter = {};
    if (role === 'patient') filter.patient = _id;
    if (role === 'doctor')  filter.doctor  = _id;

    if (status) filter.status = status;

    const total = await Appointment.countDocuments(filter);
    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email avatar phone')
      .populate('doctor',  'name avatar')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/appointments
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, type, symptoms } = req.body;

    // Check slot is not already taken
    const conflict = await Appointment.findOne({
      doctor: doctorId, date: new Date(date), timeSlot,
      status: { $in: ['pending', 'confirmed'] }
    });
    if (conflict) return res.status(409).json({ success: false, message: 'Slot already booked' });

    const doctorProfile = await Doctor.findOne({ user: doctorId });
    const roomId = type === 'video' ? uuidv4() : undefined;

    const appointment = await Appointment.create({
      patient: req.user._id, doctor: doctorId,
      date: new Date(date), timeSlot, type,
      symptoms, fee: doctorProfile?.consultationFee || 500, roomId
    });

    await appointment.populate('doctor', 'name email');
    await appointment.populate('patient', 'name email');

    // Notifications
    await createNotification({
      recipient: doctorId, type: 'appointment-confirmed',
      title: 'New Appointment Booked',
      message: `${appointment.patient.name} booked an appointment for ${new Date(date).toDateString()} at ${timeSlot}`
    });
    await createNotification({
      recipient: req.user._id, type: 'appointment-confirmed',
      title: 'Appointment Confirmed',
      message: `Your appointment with Dr. ${appointment.doctor.name} is confirmed for ${new Date(date).toDateString()} at ${timeSlot}`
    });

    res.status(201).json({ success: true, data: appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/appointments/:id
exports.updateAppointment = async (req, res) => {
  try {
    let appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const isOwner = appointment.patient.toString() === req.user._id.toString()
      || appointment.doctor.toString() === req.user._id.toString()
      || req.user.role === 'admin';
    if (!isOwner) return res.status(403).json({ success: false, message: 'Not authorized' });

    appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('patient', 'name email')
      .populate('doctor', 'name email');

    if (req.body.status === 'cancelled') {
      await createNotification({
        recipient: appointment.patient._id, type: 'appointment-cancelled',
        title: 'Appointment Cancelled',
        message: `Your appointment on ${appointment.date.toDateString()} has been cancelled.`
      });
    }

    res.json({ success: true, data: appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/appointments/slots/:doctorId
exports.getAvailableSlots = async (req, res) => {
  try {
    const { date } = req.query;
    const { doctorId } = req.params;

    const doctor = await Doctor.findOne({ user: doctorId });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const dayName = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(date).getDay()];
    const daySlots = doctor.slots.filter(s => s.day === dayName && s.isAvailable);

    // Generate time slots from ranges
    const allSlots = [];
    daySlots.forEach(slot => {
      let [h, m] = slot.startTime.split(':').map(Number);
      const [eh, em] = slot.endTime.split(':').map(Number);
      while (h * 60 + m < eh * 60 + em) {
        const label = `${h % 12 || 12}:${m.toString().padStart(2,'0')} ${h < 12 ? 'AM' : 'PM'}`;
        allSlots.push(label);
        m += 30;
        if (m >= 60) { h += 1; m -= 60; }
      }
    });

    // Remove already booked
    const booked = await Appointment.find({
      doctor: doctorId, date: new Date(date),
      status: { $in: ['pending','confirmed'] }
    }).select('timeSlot');
    const bookedSlots = new Set(booked.map(a => a.timeSlot));

    const available = allSlots.map(s => ({ time: s, available: !bookedSlots.has(s) }));
    res.json({ success: true, data: available });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/appointments/:id
exports.getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name email phone avatar')
      .populate('doctor', 'name email avatar');
    if (!appointment) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
