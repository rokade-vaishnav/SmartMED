const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany(); await Doctor.deleteMany(); await Patient.deleteMany();

  // Admin
  const admin = await User.create({ name: 'Admin User', email: 'admin@smartmed.com', password: 'Admin@123', role: 'admin', isVerified: true });

  // Doctors
  const doctorData = [
    { name: 'Dr. Priya Sharma', email: 'priya@smartmed.com', spec: 'Cardiologist', exp: 12, fee: 800, hospital: 'City Heart Hospital' },
    { name: 'Dr. Rahul Gupta',  email: 'rahul@smartmed.com', spec: 'Neurologist',  exp: 8,  fee: 700, hospital: 'Brain & Spine Clinic' },
    { name: 'Dr. Anita Singh',  email: 'anita@smartmed.com', spec: 'Pediatrician', exp: 15, fee: 600, hospital: 'Children\'s Care Center' },
    { name: 'Dr. Vikram Patel', email: 'vikram@smartmed.com',spec: 'Orthopedist',  exp: 10, fee: 650, hospital: 'Bone & Joint Hospital' },
    { name: 'Dr. Meena Roy',    email: 'meena@smartmed.com', spec: 'Dermatologist',exp: 7,  fee: 550, hospital: 'Skin Care Clinic' },
  ];

  const defaultSlots = [
    { day: 'Mon', startTime: '09:00', endTime: '13:00', isAvailable: true },
    { day: 'Wed', startTime: '09:00', endTime: '13:00', isAvailable: true },
    { day: 'Fri', startTime: '14:00', endTime: '18:00', isAvailable: true },
  ];

  for (const d of doctorData) {
    const user = await User.create({ name: d.name, email: d.email, password: 'Doctor@123', role: 'doctor', isVerified: true });
    await Doctor.create({
      user: user._id, specialization: d.spec, experience: d.exp,
      consultationFee: d.fee, hospital: d.hospital, licenseNumber: `LIC${Math.random().toString(36).substr(2,8).toUpperCase()}`,
      slots: defaultSlots, rating: (3.5 + Math.random() * 1.5).toFixed(1), reviewCount: Math.floor(Math.random() * 200)
    });
  }

  // Patients
  const patientData = [
    { name: 'Amit Kumar',    email: 'amit@example.com',    blood: 'O+', gender: 'male' },
    { name: 'Sunita Devi',   email: 'sunita@example.com',  blood: 'A+', gender: 'female' },
    { name: 'Ravi Verma',    email: 'ravi@example.com',    blood: 'B-', gender: 'male' },
  ];
  for (const p of patientData) {
    const user = await User.create({ name: p.name, email: p.email, password: 'Patient@123', role: 'patient', isVerified: true });
    await Patient.create({ user: user._id, bloodGroup: p.blood, gender: p.gender, dateOfBirth: new Date('1990-01-01') });
  }

  console.log('✅ Database seeded successfully');
  console.log('Admin:   admin@smartmed.com / Admin@123');
  console.log('Doctor:  priya@smartmed.com / Doctor@123');
  console.log('Patient: amit@example.com   / Patient@123');
  process.exit();
};

seed().catch(err => { console.error(err); process.exit(1); });
