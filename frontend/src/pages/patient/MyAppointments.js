import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

import {
  Calendar,
  Video,
  Mic,
  User,
  X
} from 'lucide-react';

export default function MyAppointments() {

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {

    api
      .get('/appointments')
      .then(r => setAppointments(r.data.data || []))
      .finally(() => setLoading(false));

  }, []);

  const cancel = async (id) => {

    if (!window.confirm('Cancel this appointment?'))
      return;

    try {

      await api.put(`/appointments/${id}`, {
        status: 'cancelled',
        cancellationReason: 'Patient cancelled'
      });

      setAppointments(prev =>
        prev.map(a =>
          a._id === id
            ? { ...a, status: 'cancelled' }
            : a
        )
      );

      toast.success('Appointment cancelled');

    } catch {

      toast.error('Failed to cancel');

    }

  };

  const statusBadge = (s) => {

    const map = {
      confirmed: 'badge-success',
      pending: 'badge-warning',
      completed: 'badge-info',
      cancelled: 'badge-danger',
      'no-show': 'badge-gray'
    };

    return (
      <span className={`badge ${map[s] || 'badge-gray'}`}>
        {s}
      </span>
    );
  };

  const typeIcon = (t) => {

    if (t === 'video')
      return <Video size={14} />;

    if (t === 'audio')
      return <Mic size={14} />;

    return <User size={14} />;
  };

  const filtered =
    filter === 'all'
      ? appointments
      : appointments.filter(a => a.status === filter);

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
            My Appointments
          </h1>

          <p className="page-subtitle">
            {appointments.length} total appointments
          </p>

        </div>

        <Link
          to="/patient/doctors"
          className="btn btn-primary hover-soft"
        >
          + Book New
        </Link>

      </div>

      {/* Filter Tabs */}
      <div
        className="hover-card"
        style={{
          display: 'flex',
          gap: 8,
          marginBottom: '1.5rem',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 4,
          width: 'fit-content'
        }}
      >

        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(f => (

          <button
            key={f}
            onClick={() => setFilter(f)}
            className="btn btn-sm hover-soft"
            style={{
              background:
                filter === f
                  ? 'var(--primary)'
                  : 'transparent',

              color:
                filter === f
                  ? 'white'
                  : 'var(--text-muted)',

              border: 'none',
              textTransform: 'capitalize'
            }}
          >
            {f}
          </button>

        ))}

      </div>

      {filtered.length === 0 ? (

        <div
          className="card hover-card"
          style={{
            textAlign: 'center',
            padding: '3rem'
          }}
        >

          <Calendar
            size={48}
            style={{
              opacity: 0.2,
              margin: '0 auto 1rem'
            }}
          />

          <p style={{ color: 'var(--text-muted)' }}>
            No {filter !== 'all' ? filter : ''} appointments
          </p>

          <Link
            to="/patient/doctors"
            className="btn btn-primary btn-sm hover-soft"
            style={{ marginTop: 12 }}
          >
            Book an Appointment
          </Link>

        </div>

      ) : (

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12
          }}
        >

          {filtered.map(a => (

            <div
              key={a._id}
              className="card hover-card"
              style={{ padding: '1.25rem' }}
            >

              <div
                className="flex items-center justify-between"
                style={{
                  flexWrap: 'wrap',
                  gap: 12
                }}
              >

                <div className="flex items-center gap-3">

                  <div
                    className="avatar hover-soft"
                    style={{
                      width: 48,
                      height: 48,
                      fontSize: 18,
                      background: 'var(--primary-light)',
                      color: 'var(--primary)'
                    }}
                  >
                    {a.doctor?.name?.[0] || 'D'}
                  </div>

                  <div>

                    <div style={{ fontWeight: 600 }}>
                      {a.doctor?.name}
                    </div>

                    <div
                      style={{
                        fontSize: 13,
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8
                      }}
                    >

                      <span>
                        {format(
                          new Date(a.date),
                          'MMM d, yyyy'
                        )}
                      </span>

                      <span>·</span>

                      <span>{a.timeSlot}</span>

                      <span
                        className="flex items-center gap-1"
                        style={{
                          color: 'var(--text-muted)'
                        }}
                      >
                        · {typeIcon(a.type)} {a.type}
                      </span>

                    </div>

                    {a.symptoms && (

                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginTop: 2
                        }}
                      >
                        Symptoms: {a.symptoms}
                      </div>

                    )}

                  </div>

                </div>

                <div className="flex items-center gap-2">

                  {statusBadge(a.status)}

                  {a.type === 'video' &&
                    a.status === 'confirmed' &&
                    a.roomId && (

                    <Link
                      to={`/consultation/${a.roomId}`}
                      className="btn btn-primary btn-sm hover-soft"
                    >
                      <Video size={14} /> Join
                    </Link>

                  )}

                  {['pending', 'confirmed'].includes(a.status) && (

                    <button
                      onClick={() => cancel(a._id)}
                      className="btn btn-danger btn-sm hover-soft"
                    >
                      <X size={14} /> Cancel
                    </button>

                  )}

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}