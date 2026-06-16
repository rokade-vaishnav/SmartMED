const MedicalRecord = require('../models/MedicalRecord');
const cloudinary = require('../config/cloudinary');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Cloudinary storage
const storage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'smartmed/records', allowed_formats: ['jpg','png','pdf','doc','docx'], resource_type: 'auto' }
});
exports.upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// @route POST /api/records
exports.uploadRecord = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const { title, type, notes, patientId, tags } = req.body;
    const record = await MedicalRecord.create({
      patient: patientId || req.user._id,
      uploadedBy: req.user._id,
      title, type, notes,
      fileUrl: req.file.path,
      publicId: req.file.filename,
      fileType: req.file.format || req.file.mimetype,
      fileSize: req.file.size,
      tags: tags ? JSON.parse(tags) : [],
      doctor: req.user.role === 'doctor' ? req.user._id : undefined
    });

    res.status(201).json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/records
exports.getRecords = async (req, res) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const filter = { patient: req.query.patientId || req.user._id };
    if (type) filter.type = type;

    const total = await MedicalRecord.countDocuments(filter);
    const records = await MedicalRecord.find(filter)
      .populate('uploadedBy', 'name role')
      .populate('doctor', 'name')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route DELETE /api/records/:id
exports.deleteRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Not found' });
    if (record.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    if (record.publicId) await cloudinary.uploader.destroy(record.publicId, { resource_type: 'auto' });
    await record.deleteOne();

    res.json({ success: true, message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
