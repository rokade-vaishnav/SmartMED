import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import {
  Calendar,
  FileText,
  Stethoscope,
  Brain,
  Upload,
  AlertTriangle
} from 'lucide-react';

import { format } from 'date-fns';

export default function PatientDashboard() {

  const { user } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    Promise.all([
      api.get('/appointments?limit=5'),
      api.get('/prescriptions'),
    ])
      .then(([a, p]) => {

        setAppointments(a.data.data || []);
        setPrescriptions(p.data.data || []);

      })
      .finally(() => setLoading(false));

  }, []);

  const upcoming = appointments.filter(
    a =>
      new Date(a.date) >= new Date() &&
      a.status !== 'cancelled'
  );

  const stats = [
    {
      label: 'Upcoming Appointments',
      value: upcoming.length,
      icon: Calendar,
      color: '#0EA5E9',
      bg: '#E0F2FE'
    },
    {
      label: 'Active Prescriptions',
      value: prescriptions.filter(p => p.isActive).length,
      icon: FileText,
      color: '#10B981',
      bg: '#D1FAE5'
    },
    {
      label: 'Total Consultations',
      value: appointments.filter(
        a => a.status === 'completed'
      ).length,
      icon: Stethoscope,
      color: '#8B5CF6',
      bg: '#EDE9FE'
    },
  ];

  const quickLinks = [
    {
      to: '/patient/doctors',
      label: 'Find a Doctor',
      icon: Stethoscope,
      color: '#0EA5E9'
    },
    {
      to: '/patient/appointments',
      label: 'My Appointments',
      icon: Calendar,
      color: '#10B981'
    },
    {
      to: '/patient/prescriptions',
      label: 'Prescriptions',
      icon: FileText,
      color: '#8B5CF6'
    },
    {
      to: '/patient/records',
      label: 'Upload Record',
      icon: Upload,
      color: '#F59E0B'
    },
    {
      to: '/patient/ai',
      label: 'AI Symptom Check',
      icon: Brain,
      color: '#EF4444'
    },
  ];

  const statusBadge = (s) => {

    const map = {
      confirmed: 'badge-success',
      pending: 'badge-warning',
      completed: 'badge-info',
      cancelled: 'badge-danger'
    };

    return (
      <span className={`badge ${map[s] || 'badge-gray'}`}>
        {s}
      </span>
    );
  };

  if (loading)
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 300
        }}
      >
        <div
          className="spinner"
          style={{
            width: 32,
            height: 32,
            border: '3px solid var(--border)',
            borderTopColor: 'var(--primary)'
          }}
        />
      </div>
    );

  return (

    <div>

      {/* Header */}
      <div className="page-header">

        <div>

          <h1 className="page-title">
            Good {new Date().getHours() < 12 ? 'Morning' : 'Evening'},
            {' '}
            {user.name.split(' ')[0]} 👋
          </h1>

          <p className="page-subtitle">
            Here's your health summary for today
          </p>

        </div>

        <Link
          to="/patient/doctors"
          className="btn btn-primary hover-soft"
        >
          Book Appointment
        </Link>

      </div>

      {/* Stats */}
      <div className="stats-grid">

        {stats.map(s => (

          <div
            key={s.label}
            className="stat-card hover-card"
          >

            <div className="flex items-center justify-between">

              <div>

                <div className="stat-value">
                  {s.value}
                </div>

                <div className="stat-label">
                  {s.label}
                </div>

              </div>

              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: s.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <s.icon size={22} color={s.color} />
              </div>

            </div>

          </div>

        ))}

      </div>

      <div
        className="grid-2"
        style={{ gap: '1.5rem' }}
      >

        {/* Upcoming appointments */}
        <div className="card hover-card">

          <div className="flex items-center justify-between mb-4">

            <h3
              style={{
                fontSize: 16,
                fontWeight: 600
              }}
            >
              Upcoming Appointments
            </h3>

            <Link
              to="/patient/appointments"
              style={{
                fontSize: 13,
                color: 'var(--primary)',
                textDecoration: 'none'
              }}
            >
              View all →
            </Link>

          </div>

          {upcoming.length === 0 ? (

            <div
              style={{
                textAlign: 'center',
                padding: '2rem',
                color: 'var(--text-muted)'
              }}
            >

              <Calendar
                size={36}
                style={{
                  opacity: 0.3,
                  margin: '0 auto 8px'
                }}
              />

              <p style={{ fontSize: 14 }}>
                No upcoming appointments
              </p>

              <Link
                to="/patient/doctors"
                className="btn btn-primary btn-sm hover-soft"
                style={{ marginTop: 12 }}
              >
                Book Now
              </Link>

            </div>

          ) : upcoming.slice(0, 4).map(a => (

            <div
              key={a._id}
              className="appointment-card hover-card mb-2"
            >

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-3">

                  <div
                    className="avatar"
                    style={{
                      width: 40,
                      height: 40
                    }}
                  >
                    {a.doctor?.name?.[0] || 'D'}
                  </div>

                  <div>

                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 500
                      }}
                    >
                      Dr. {a.doctor?.name}
                    </div>

                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--text-muted)'
                      }}
                    >
                      {format(
                        new Date(a.date),
                        'MMM d, yyyy'
                      )}
                      {' · '}
                      {a.timeSlot}
                    </div>

                  </div>

                </div>

                {statusBadge(a.status)}

              </div>

            </div>

          ))}

        </div>

        {/* Quick Access */}
        <div className="card hover-card">

          <h3
            style={{
              fontSize: 16,
              fontWeight: 600,
              marginBottom: '1rem'
            }}
          >
            Quick Access
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 10
            }}
          >

            {quickLinks.map(l => (

              <Link
                key={l.to}
                to={l.to}
                className="hover-soft"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  textDecoration: 'none',
                  color: 'var(--text)',
                  transition: 'all 0.15s'
                }}
                onMouseEnter={e =>
                  e.currentTarget.style.borderColor = l.color
                }
                onMouseLeave={e =>
                  e.currentTarget.style.borderColor = 'var(--border)'
                }
              >

                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    background: l.color + '20',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <l.icon size={18} color={l.color} />
                </div>

                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 500
                  }}
                >
                  {l.label}
                </span>

              </Link>

            ))}

          </div>

        </div>

      </div>

      {/* SOS */}
      <div
        className="card hover-card glow-hover mt-6"
        style={{
          background:
            'linear-gradient(135deg,#FEF2F2,#FEE2E2)',
          border: '1px solid #FECACA'
        }}
      >

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: '#EF4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <AlertTriangle size={22} color="white" />
            </div>

            <div>

              <div
                style={{
                  fontWeight: 600,
                  color: '#991B1B'
                }}
              >
                Emergency SOS
              </div>

              <div
                style={{
                  fontSize: 13,
                  color: '#B91C1C'
                }}
              >
                Tap to alert emergency contacts & find nearest hospital
              </div>

            </div>

          </div>

          <button
            className="btn hover-soft"
            style={{
              background: '#EF4444',
              color: 'white',
              fontWeight: 600,
              padding: '12px 24px'
            }}
            onClick={() => {

              if (navigator.geolocation) {

                navigator.geolocation.getCurrentPosition(pos => {

                  api.post('/emergency/sos', {
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                    message: 'SOS from SmartMed app'
                  });

                  alert('🚨 SOS sent! Emergency contacts notified.');

                });

              }

            }}
          >
            SOS
          </button>

        </div>

      </div>

    </div>
  );
}