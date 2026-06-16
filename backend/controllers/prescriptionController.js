const Prescription = require('../models/Prescription');
const { createNotification } = require('../utils/notify');

// @route POST /api/prescriptions
exports.createPrescription = async (req, res) => {
  try {
    const { patientId, appointmentId, medicines, diagnosis, notes, validUntil } = req.body;

    const prescription = await Prescription.create({
      patient: patientId, doctor: req.user._id,
      appointment: appointmentId, medicines, diagnosis, notes, validUntil
    });

    await prescription.populate('patient', 'name email');
    await prescription.populate('doctor', 'name');

    await createNotification({
      recipient: patientId, type: 'prescription-ready',
      title: 'New Prescription',
      message: `Dr. ${prescription.doctor.name} has issued a new prescription for you.`
    });

    res.status(201).json({ success: true, data: prescription });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/prescriptions
exports.getPrescriptions = async (req, res) => {
  try {
    const { role, _id } = req.user;
    const filter = role === 'patient' ? { patient: _id } : { doctor: _id };

    const prescriptions = await Prescription.find(filter)
      .populate('patient', 'name avatar')
      .populate('doctor',  'name avatar')
      .populate('appointment', 'date timeSlot')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: prescriptions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/prescriptions/:id
exports.getPrescription = async (req, res) => {
  try {
    const p = await Prescription.findById(req.params.id)
      .populate('patient', 'name email phone avatar')
      .populate('doctor', 'name email')
      .populate('appointment', 'date timeSlot type');
    if (!p) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: p });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/prescriptions/:id/share-pharmacy
exports.shareWithPharmacy = async (req, res) => {
  try {
    const p = await Prescription.findByIdAndUpdate(
      req.params.id,
      { sharedWithPharmacy: true, pharmacyId: req.body.pharmacyId },
      { new: true }
    );
    res.json({ success: true, data: p });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
