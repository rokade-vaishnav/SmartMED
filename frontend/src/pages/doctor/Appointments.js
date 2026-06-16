import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Video } from 'lucide-react';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/appointments').then(r => setAppointments(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  const update = async (id, status) => {
    await api.put(`/appointments/${id}`, { status });
    setAppointments(prev => prev.map(a => a._id === id ? { ...a, status } : a));
    toast.success(`Appointment ${status}`);
  };

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

  const statusBadge = (s) => {
    const m = { confirmed:'badge-success',pending:'badge-warning',completed:'badge-info',cancelled:'badge-danger','no-show':'badge-gray' };
    return <span className={`badge ${m[s]||'badge-gray'}`}>{s}</span>;
  };

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:300}}>
    <div className="spinner" style={{width:32,height:32,border:'3px solid var(--border)',borderTopColor:'var(--primary)'}} /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">{appointments.length} total appointments</p>
        </div>
      </div>

      <div style={{ display:'flex',gap:8,marginBottom:'1.5rem',background:'white',border:'1px solid var(--border)',borderRadius:10,padding:4,width:'fit-content' }}>
        {['all','pending','confirmed','completed','cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className="btn btn-sm"
            style={{ background: filter===f?'var(--primary)':'transparent', color: filter===f?'white':'var(--text-muted)', border:'none', textTransform:'capitalize' }}>
            {f}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding:0 }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Patient</th><th>Date & Time</th><th>Type</th><th>Symptoms</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a._id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="avatar" style={{ width:32,height:32,fontSize:12,background:'var(--primary-light)',color:'var(--primary)' }}>{a.patient?.name?.[0]||'P'}</div>
                      <div>
                        <div style={{ fontWeight:500,fontSize:14 }}>{a.patient?.name}</div>
                        <div style={{ fontSize:12,color:'var(--text-muted)' }}>{a.patient?.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize:13 }}>
                    {format(new Date(a.date),'MMM d, yyyy')}<br />
                    <span style={{ color:'var(--text-muted)' }}>{a.timeSlot}</span>
                  </td>
                  <td><span className="badge badge-info" style={{ textTransform:'capitalize' }}>{a.type}</span></td>
                  <td style={{ fontSize:13,color:'var(--text-muted)',maxWidth:180 }} className="truncate">{a.symptoms||'—'}</td>
                  <td>{statusBadge(a.status)}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      {a.status === 'pending' && (
                        <button onClick={() => update(a._id,'confirmed')} className="btn btn-secondary btn-sm" style={{ fontSize:12 }}>Confirm</button>
                      )}
                      {a.status === 'confirmed' && (
                        <>
                          <button onClick={() => update(a._id,'completed')} className="btn btn-primary btn-sm" style={{ fontSize:12 }}>Complete</button>
                          {a.type==='video' && a.roomId && (
                            <Link to={`/consultation/${a.roomId}`} className="btn btn-outline btn-sm" style={{ fontSize:12 }}>
                              <Video size={12} /> Join
                            </Link>
                          )}
                        </>
                      )}
                      <Link to={`/doctor/prescriptions/new?patient=${a.patient?._id}&appointment=${a._id}`}
                        className="btn btn-outline btn-sm" style={{ fontSize:12 }}>Rx</Link>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign:'center',color:'var(--text-muted)',padding:'2rem' }}>No appointments found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
