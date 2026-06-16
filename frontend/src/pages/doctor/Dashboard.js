import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Calendar, Users, FileText, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments').then(r => setAppointments(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  const today = new Date(); today.setHours(0,0,0,0);
  const todayAppts = appointments.filter(a => new Date(a.date) >= today && new Date(a.date) < new Date(today.getTime() + 86400000));
  const pending = appointments.filter(a => a.status === 'pending');
  const completed = appointments.filter(a => a.status === 'completed');

  const stats = [
    { label: "Today's Appointments", value: todayAppts.length, icon: Calendar, color:'#0EA5E9', bg:'#E0F2FE' },
    { label: 'Pending Approval',     value: pending.length,    icon: Clock,     color:'#F59E0B', bg:'#FEF3C7' },
    { label: 'Completed',            value: completed.length,  icon: Users,     color:'#10B981', bg:'#D1FAE5' },
    { label: 'Total Appointments',   value: appointments.length,icon:FileText,  color:'#8B5CF6', bg:'#EDE9FE' },
  ];

  const statusBadge = (s) => {
    const m = { confirmed:'badge-success',pending:'badge-warning',completed:'badge-info',cancelled:'badge-danger' };
    return <span className={`badge ${m[s]||'badge-gray'}`}>{s}</span>;
  };

  const confirmAppointment = async (id) => {
    await api.put(`/appointments/${id}`, { status: 'confirmed' });
    setAppointments(prev => prev.map(a => a._id === id ? { ...a, status:'confirmed' } : a));
  };

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:300}}>
    <div className="spinner" style={{width:32,height:32,border:'3px solid var(--border)',borderTopColor:'var(--primary)'}} /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Dashboard</h1>
          <p className="page-subtitle">Welcome back, Dr. {user.name.split(' ').slice(-1)[0]} · {format(new Date(),'EEEE, MMMM d')}</p>
        </div>
        <Link to="/doctor/prescriptions/new" className="btn btn-primary">+ Write Prescription</Link>
      </div>

      <div className="stats-grid">
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="flex items-center justify-between">
              <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
              <div style={{ width:48,height:48,borderRadius:12,background:s.bg,display:'flex',alignItems:'center',justifyContent:'center' }}>
                <s.icon size={22} color={s.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap:'1.5rem' }}>
        {/* Today's schedule */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontSize:16,fontWeight:600 }}>Today's Schedule</h3>
            <Link to="/doctor/appointments" style={{ fontSize:13,color:'var(--primary)',textDecoration:'none' }}>View all →</Link>
          </div>
          {todayAppts.length === 0 ? (
            <div style={{ textAlign:'center',padding:'2rem',color:'var(--text-muted)' }}>
              <Calendar size={36} style={{ opacity:0.3,margin:'0 auto 8px' }} />
              <p style={{ fontSize:14 }}>No appointments today</p>
            </div>
          ) : todayAppts.slice(0,5).map(a => (
            <div key={a._id} className="appointment-card mb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="avatar" style={{ width:36,height:36,fontSize:14,background:'var(--primary-light)',color:'var(--primary)' }}>
                    {a.patient?.name?.[0]||'P'}
                  </div>
                  <div>
                    <div style={{ fontSize:14,fontWeight:500 }}>{a.patient?.name}</div>
                    <div style={{ fontSize:12,color:'var(--text-muted)' }}>{a.timeSlot} · {a.type}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {statusBadge(a.status)}
                  {a.status === 'pending' && (
                    <button onClick={() => confirmAppointment(a._id)} className="btn btn-secondary btn-sm" style={{ fontSize:12 }}>
                      Confirm
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pending approvals */}
        <div className="card">
          <h3 style={{ fontSize:16,fontWeight:600,marginBottom:'1rem' }}>Pending Approvals ({pending.length})</h3>
          {pending.length === 0 ? (
            <div style={{ textAlign:'center',padding:'2rem',color:'var(--text-muted)',fontSize:14 }}>No pending approvals</div>
          ) : pending.slice(0,5).map(a => (
            <div key={a._id} className="appointment-card mb-2">
              <div className="flex items-center justify-between">
                <div>
                  <div style={{ fontSize:14,fontWeight:500 }}>{a.patient?.name}</div>
                  <div style={{ fontSize:12,color:'var(--text-muted)' }}>{format(new Date(a.date),'MMM d')} at {a.timeSlot}</div>
                  {a.symptoms && <div style={{ fontSize:12,color:'var(--text-muted)',marginTop:2 }}>"{a.symptoms}"</div>}
                </div>
                <button onClick={() => confirmAppointment(a._id)} className="btn btn-primary btn-sm">Confirm</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
