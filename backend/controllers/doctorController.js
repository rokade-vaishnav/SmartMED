const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');

// @route GET /api/doctors
exports.getDoctors = async (req, res) => {
  try {
    const { specialization, search, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (specialization) filter.specialization = new RegExp(specialization, 'i');
    if (search) {
      const users = await User.find({ name: new RegExp(search, 'i'), role: 'doctor' }).select('_id');
      filter.user = { $in: users.map(u => u._id) };
    }

    const total = await Doctor.countDocuments(filter);
    const doctors = await Doctor.find(filter)
      .populate('user', 'name email avatar phone')
      .sort({ rating: -1, experience: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/doctors/:id
exports.getDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.params.id })
      .populate('user', 'name email avatar phone address');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, data: doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/doctors/profile
exports.updateProfile = async (req, res) => {
  try {
    const { specialization, experience, hospital, department, consultationFee, bio, slots, languages, qualifications } = req.body;
    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { specialization, experience, hospital, department, consultationFee, bio, slots, languages, qualifications },
      { new: true, upsert: true }
    ).populate('user', 'name email avatar');
    res.json({ success: true, data: doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/doctors/patients
exports.getMyPatients = async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctor: req.user._id, status: 'completed' })
      .populate('patient', 'name email avatar phone').sort({ date: -1 });

    const seen = new Set();
    const patients = [];
    appointments.forEach(a => {
      if (!seen.has(String(a.patient._id))) {
        seen.add(String(a.patient._id));
        patients.push(a.patient);
      }
    });
    res.json({ success: true, data: patients });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/doctors/specializations
exports.getSpecializations = async (req, res) => {
  try {
    const specs = await Doctor.distinct('specialization');
    res.json({ success: true, data: specs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
