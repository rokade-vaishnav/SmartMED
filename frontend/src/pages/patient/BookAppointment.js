import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import api from '../../utils/api';
import toast from 'react-hot-toast';

import {
  format,
  addDays
} from 'date-fns';

import {
  ChevronLeft,
  Video,
  Mic,
  User
} from 'lucide-react';

export default function BookAppointment() {

  const { doctorId } = useParams();

  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);

  const [selectedDate, setSelectedDate] = useState(
    new Date()
  );

  const [slots, setSlots] = useState([]);

  const [selectedSlot, setSelectedSlot] =
    useState('');

  const [type, setType] = useState('in-person');

  const [symptoms, setSymptoms] = useState('');

  const [loading, setLoading] = useState(false);

  const [slotsLoading, setSlotsLoading] =
    useState(false);

  useEffect(() => {

    api
      .get(`/doctors/${doctorId}`)
      .then(r => setDoctor(r.data.data));

  }, [doctorId]);

  useEffect(() => {

    if (!selectedDate) return;

    setSlotsLoading(true);

    api
      .get(`/appointments/slots/${doctorId}`, {
        params: {
          date: format(selectedDate, 'yyyy-MM-dd')
        }
      })
      .then(r => setSlots(r.data.data || []))
      .finally(() => setSlotsLoading(false));

  }, [selectedDate, doctorId]);

  const handleBook = async () => {

    if (!selectedSlot) {

      toast.error('Please select a time slot');

      return;
    }

    setLoading(true);

    try {

      await api.post('/appointments', {
        doctorId,
        date: format(selectedDate, 'yyyy-MM-dd'),
        timeSlot: selectedSlot,
        type,
        symptoms
      });

      toast.success(
        'Appointment booked successfully!'
      );

      navigate('/patient/appointments');

    } catch (err) {

      toast.error(
        err.response?.data?.message ||
        'Booking failed'
      );

    } finally {

      setLoading(false);

    }

  };

  const dates = Array.from(
    { length: 7 },
    (_, i) => addDays(new Date(), i)
  );

  const consultTypes = [

    {
      value: 'in-person',
      label: 'In-Person',
      icon: User
    },

    {
      value: 'video',
      label: 'Video Call',
      icon: Video
    },

    {
      value: 'audio',
      label: 'Audio Call',
      icon: Mic
    }

  ];

  if (!doctor)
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

    <div style={{ maxWidth: 700 }}>

      {/* BACK */}
      <button
        onClick={() => navigate(-1)}
        className="btn btn-outline btn-sm mb-4 hover-soft"
      >
        <ChevronLeft size={16} />
        Back
      </button>

      {/* HEADER */}
      <div className="page-header">

        <div>

          <h1 className="page-title">
            Book Appointment
          </h1>

          <p className="page-subtitle">
            Schedule a consultation with {doctor.user?.name}
          </p>

        </div>

      </div>

      {/* DOCTOR SUMMARY */}
      <div className="card hover-card glow-hover mb-6">

        <div className="flex items-center gap-4">

          <div
            className="avatar hover-soft"
            style={{
              width: 64,
              height: 64,
              fontSize: 24,
              background: 'var(--primary-light)',
              color: 'var(--primary)'
            }}
          >
            {doctor.user?.name?.[0]}
          </div>

          <div>

            <h2
              style={{
                fontSize: 18,
                fontWeight: 600
              }}
            >
              {doctor.user?.name}
            </h2>

            <p
              style={{
                color: 'var(--primary)',
                fontWeight: 500
              }}
            >
              {doctor.specialization}
            </p>

            <p
              style={{
                fontSize: 13,
                color: 'var(--text-muted)'
              }}
            >
              {doctor.hospital}
              {' · '}
              {doctor.experience} yrs exp
              {' · '}
              ₹{doctor.consultationFee}
            </p>

          </div>

        </div>

      </div>

      {/* CONSULTATION TYPE */}
      <div className="card hover-card mb-6">

        <h3
          style={{
            fontSize: 15,
            fontWeight: 600,
            marginBottom: '1rem'
          }}
        >
          Consultation Type
        </h3>

        <div
          style={{
            display: 'flex',
            gap: 12
          }}
        >

          {consultTypes.map(t => (

            <button
              key={t.value}
              onClick={() => setType(t.value)}
              className="btn hover-soft"
              style={{
                flex: 1,
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 6,
                padding: '16px 12px',

                background:
                  type === t.value
                    ? 'var(--primary-light)'
                    : 'var(--bg)',

                border: `2px solid ${
                  type === t.value
                    ? 'var(--primary)'
                    : 'var(--border)'
                }`,

                color:
                  type === t.value
                    ? 'var(--primary-dark)'
                    : 'var(--text-muted)'
              }}
            >

              <t.icon size={20} />

              <span style={{ fontSize: 13 }}>
                {t.label}
              </span>

            </button>

          ))}

        </div>

      </div>

      {/* DATE PICKER */}
      <div className="card hover-card mb-6">

        <h3
          style={{
            fontSize: 15,
            fontWeight: 600,
            marginBottom: '1rem'
          }}
        >
          Select Date
        </h3>

        <div
          style={{
            display: 'flex',
            gap: 8,
            overflowX: 'auto',
            paddingBottom: 4
          }}
        >

          {dates.map(d => {

            const isSelected =
              format(d, 'yyyy-MM-dd') ===
              format(selectedDate, 'yyyy-MM-dd');

            return (

              <button
                key={d.toString()}
                onClick={() => {

                  setSelectedDate(d);

                  setSelectedSlot('');

                }}
                className="hover-soft"
                style={{
                  minWidth: 72,
                  padding: '12px 8px',

                  border: `2px solid ${
                    isSelected
                      ? 'var(--primary)'
                      : 'var(--border)'
                  }`,

                  borderRadius: 10,

                  background:
                    isSelected
                      ? 'var(--primary)'
                      : 'white',

                  color:
                    isSelected
                      ? 'white'
                      : 'var(--text)',

                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >

                <div
                  style={{
                    fontSize: 11,
                    marginBottom: 4
                  }}
                >
                  {format(d, 'EEE')}
                </div>

                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 700
                  }}
                >
                  {format(d, 'd')}
                </div>

                <div style={{ fontSize: 11 }}>
                  {format(d, 'MMM')}
                </div>

              </button>

            );

          })}

        </div>

      </div>

      {/* TIME SLOTS */}
      <div className="card hover-card mb-6">

        <h3
          style={{
            fontSize: 15,
            fontWeight: 600,
            marginBottom: '1rem'
          }}
        >
          Available Slots — {format(selectedDate, 'EEEE, MMM d')}
        </h3>

        {slotsLoading ? (

          <div
            style={{
              textAlign: 'center',
              padding: '1rem',
              color: 'var(--text-muted)',
              fontSize: 14
            }}
          >
            Loading slots…
          </div>

        ) : slots.length === 0 ? (

          <div
            style={{
              textAlign: 'center',
              padding: '1rem',
              color: 'var(--text-muted)',
              fontSize: 14
            }}
          >
            No slots available on this day
          </div>

        ) : (

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8
            }}
          >

            {slots.map(s => (

              <button
                key={s.time}
                disabled={!s.available}
                onClick={() => setSelectedSlot(s.time)}
                className="hover-soft"
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,

                  border: `1.5px solid ${
                    selectedSlot === s.time
                      ? 'var(--primary)'
                      : s.available
                        ? 'var(--border)'
                        : '#E2E8F0'
                  }`,

                  background:
                    selectedSlot === s.time
                      ? 'var(--primary)'
                      : s.available
                        ? 'white'
                        : '#F8FAFC',

                  color:
                    selectedSlot === s.time
                      ? 'white'
                      : s.available
                        ? 'var(--text)'
                        : '#CBD5E1',

                  cursor:
                    s.available
                      ? 'pointer'
                      : 'not-allowed',

                  fontSize: 13,
                  fontWeight: 500
                }}
              >
                {s.time}
              </button>

            ))}

          </div>

        )}

      </div>

      {/* SYMPTOMS */}
      <div className="card hover-card mb-6">

        <h3
          style={{
            fontSize: 15,
            fontWeight: 600,
            marginBottom: '1rem'
          }}
        >
          Describe Your Symptoms

          <span
            style={{
              color: 'var(--text-muted)',
              fontWeight: 400
            }}
          >
            {' '} (optional)
          </span>

        </h3>

        <textarea
          className="form-input"
          rows={3}
          value={symptoms}
          onChange={e => setSymptoms(e.target.value)}
          placeholder="e.g. chest pain for 2 days, mild fever…"
          style={{
            resize: 'vertical'
          }}
        />

      </div>

      {/* SUMMARY */}
      {selectedSlot && (

        <div
          className="card hover-card glow-hover mb-6"
          style={{
            background: 'var(--primary-light)',
            border: '1px solid var(--primary)'
          }}
        >

          <h3
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: 'var(--primary-dark)',
              marginBottom: 8
            }}
          >
            Booking Summary
          </h3>

          <div
            style={{
              fontSize: 13,
              color: 'var(--primary-dark)',
              display: 'flex',
              flexDirection: 'column',
              gap: 4
            }}
          >

            <span>
              🩺
              <strong>
                {' '}
                {doctor.user?.name}
              </strong>
              {' — '}
              {doctor.specialization}
            </span>

            <span>
              📅
              {' '}
              {format(
                selectedDate,
                'EEEE, MMMM d, yyyy'
              )}
              {' at '}
              {selectedSlot}
            </span>

            <span>
              💬
              {' '}
              {type === 'in-person'
                ? 'In-person visit'
                : type === 'video'
                  ? 'Video consultation'
                  : 'Audio consultation'}
            </span>

            <span>
              💳 Consultation fee:
              {' '}
              <strong>
                ₹{doctor.consultationFee}
              </strong>
            </span>

          </div>

        </div>

      )}

      {/* CONFIRM BUTTON */}
      <button
        className="btn btn-primary btn-lg w-full hover-soft"
        onClick={handleBook}
        disabled={loading || !selectedSlot}
      >

        {loading ? (

          <>
            <span className="spinner" />
            Booking…
          </>

        ) : (

          `Confirm Appointment${
            selectedSlot
              ? ` — ${selectedSlot}`
              : ''
          }`

        )}

      </button>

    </div>
  );
}