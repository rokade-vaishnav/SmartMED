import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// Layout
import DashboardLayout from './components/common/DashboardLayout';

// Patient pages
import PatientDashboard from './pages/patient/Dashboard';
import FindDoctors from './pages/patient/FindDoctors';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import Prescriptions from './pages/patient/Prescriptions';
import MedicalRecords from './pages/patient/MedicalRecords';
import AIAssistant from './pages/patient/AIAssistant';
import Profile from './pages/patient/Profile';

// Doctor pages
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorAppointments from './pages/doctor/Appointments';
import DoctorPatients from './pages/doctor/Patients';
import WritePrescription from './pages/doctor/WritePrescription';
import DoctorProfile from './pages/doctor/Profile';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminAppointments from './pages/admin/Appointments';

// Consultation
import VideoConsultation from './pages/VideoConsultation';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading)
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh'
        }}
      >
        <div
          className="spinner"
          style={{
            borderTopColor: '#0EA5E9',
            border: '3px solid #E2E8F0'
          }}
        />
      </div>
    );

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role))
    return <Navigate to="/" replace />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {children}
    </motion.div>
  );
};

const RoleRedirect = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  const routes = {
    patient: '/patient',
    doctor: '/doctor',
    admin: '/admin',
    pharmacist: '/patient'
  };

  return <Navigate to={routes[user.role] || '/patient'} replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '14px'
            }
          }}
        />

        <Routes>

          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/" element={<RoleRedirect />} />

          {/* Video consultation */}
          <Route
            path="/consultation/:roomId"
            element={
              <ProtectedRoute>
                <VideoConsultation />
              </ProtectedRoute>
            }
          />

          {/* Patient */}
          <Route
            path="/patient"
            element={
              <ProtectedRoute roles={['patient', 'pharmacist']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<PatientDashboard />} />
            <Route path="doctors" element={<FindDoctors />} />
            <Route path="book/:doctorId" element={<BookAppointment />} />
            <Route path="appointments" element={<MyAppointments />} />
            <Route path="prescriptions" element={<Prescriptions />} />
            <Route path="records" element={<MedicalRecords />} />
            <Route path="ai" element={<AIAssistant />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Doctor */}
          <Route
            path="/doctor"
            element={
              <ProtectedRoute roles={['doctor']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DoctorDashboard />} />
            <Route path="appointments" element={<DoctorAppointments />} />
            <Route path="patients" element={<DoctorPatients />} />
            <Route path="prescriptions/new" element={<WritePrescription />} />
            <Route path="profile" element={<DoctorProfile />} />
          </Route>

          {/* Admin */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="appointments" element={<AdminAppointments />} />
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}