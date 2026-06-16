import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';

import {
  Search,
  Star,
  MapPin,
  Clock,
  DollarSign
} from 'lucide-react';

export default function FindDoctors() {

  const [doctors, setDoctors] = useState([]);
  const [specs, setSpecs] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDoctors = async () => {

    setLoading(true);

    try {

      const params = {};

      if (search) params.search = search;

      if (selectedSpec)
        params.specialization = selectedSpec;

      const { data } = await api.get('/doctors', {
        params
      });

      setDoctors(data.data || []);

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {

    api
      .get('/doctors/specializations')
      .then(r => setSpecs(r.data.data || []));

    fetchDoctors();

  }, []);

  useEffect(() => {

    fetchDoctors();

  }, [selectedSpec]);

  const handleSearch = (e) => {

    e.preventDefault();

    fetchDoctors();

  };

  return (

    <div>

      {/* Header */}
      <div className="page-header">

        <div>

          <h1 className="page-title">
            Find Doctors
          </h1>

          <p className="page-subtitle">
            Search from our network of verified healthcare professionals
          </p>

        </div>

      </div>

      {/* Search + Filter */}
      <div className="card hover-card mb-6">

        <form
          onSubmit={handleSearch}
          style={{
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap'
          }}
        >

          <div
            style={{
              flex: 1,
              minWidth: 200,
              position: 'relative'
            }}
          >

            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }}
            />

            <input
              className="form-input"
              style={{ paddingLeft: 38 }}
              placeholder="Search doctor by name…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>

          <select
            className="form-input form-select"
            style={{ width: 220 }}
            value={selectedSpec}
            onChange={e => setSelectedSpec(e.target.value)}
          >

            <option value="">
              All Specializations
            </option>

            {specs.map(s => (

              <option key={s} value={s}>
                {s}
              </option>

            ))}

          </select>

          <button
            type="submit"
            className="btn btn-primary hover-soft"
          >
            Search
          </button>

        </form>

      </div>

      {/* Results */}
      {loading ? (

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: '3rem'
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

      ) : doctors.length === 0 ? (

        <div
          style={{
            textAlign: 'center',
            padding: '3rem',
            color: 'var(--text-muted)'
          }}
        >
          <p>
            No doctors found. Try a different search.
          </p>
        </div>

      ) : (

        <div className="grid-3">

          {doctors.map(doc => (

            <div
              key={doc._id}
              className="card hover-card glow-hover"
            >

              <div className="flex items-center gap-3 mb-3">

                <div
                  className="avatar hover-soft"
                  style={{
                    width: 56,
                    height: 56,
                    fontSize: 20,
                    background: 'var(--primary-light)',
                    color: 'var(--primary)'
                  }}
                >
                  {doc.user?.name?.[0] || 'D'}
                </div>

                <div>

                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 15
                    }}
                  >
                    {doc.user?.name}
                  </div>

                  <div
                    style={{
                      fontSize: 13,
                      color: 'var(--primary)',
                      fontWeight: 500
                    }}
                  >
                    {doc.specialization}
                  </div>

                </div>

              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  marginBottom: '1rem'
                }}
              >

                <div className="flex items-center gap-2 text-sm text-muted">

                  <MapPin size={14} />

                  <span>
                    {doc.hospital || 'Private Practice'}
                  </span>

                </div>

                <div className="flex items-center gap-2 text-sm text-muted">

                  <Clock size={14} />

                  <span>
                    {doc.experience} yrs experience
                  </span>

                </div>

                <div className="flex items-center gap-2 text-sm text-muted">

                  <DollarSign size={14} />

                  <span>
                    ₹{doc.consultationFee} consultation fee
                  </span>

                </div>

              </div>

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-1">

                  <Star
                    size={14}
                    fill="#F59E0B"
                    color="#F59E0B"
                  />

                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 600
                    }}
                  >
                    {Number(doc.rating).toFixed(1)}
                  </span>

                  <span
                    style={{
                      fontSize: 12,
                      color: 'var(--text-muted)'
                    }}
                  >
                    ({doc.reviewCount})
                  </span>

                </div>

                <Link
                  to={`/patient/book/${doc.user?._id}`}
                  className="btn btn-primary btn-sm hover-soft"
                >
                  Book Now
                </Link>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}