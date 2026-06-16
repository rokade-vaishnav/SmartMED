import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { format } from 'date-fns';

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const params = filter ? { status: filter } : {};
    api.get('/admin/appointments', { params }).then(r => setAppointments(r.data.data||[])).finally(() => setLoading(false));
  }, [filter]);

  const statusBadge = (s) => {
    const m = { confirmed:'badge-success',pending:'badge-warning',completed:'badge-info',cancelled:'badge-danger','no-show':'badge-gray' };
    return <span className={`badge ${m[s]||'badge-gray'}`}>{s}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">All Appointments</h1><p className="page-subtitle">System-wide appointment overview</p></div>
      </div>

      <div style={{display:'flex',gap:8,marginBottom:'1.5rem',background:'white',border:'1px solid var(--border)',borderRadius:10,padding:4,width:'fit-content'}}>
        {['','pending','confirmed','completed','cancelled'].map(f => (
          <button key={f||'all'} onClick={() => setFilter(f)} className="btn btn-sm"
            style={{background:filter===f?'var(--primary)':'transparent',color:filter===f?'white':'var(--text-muted)',border:'none',textTransform:'capitalize'}}>
            {f||'All'}
          </button>
        ))}
      </div>

      <div className="card" style={{padding:0}}>
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Patient</th><th>Doctor</th><th>Date & Time</th><th>Type</th><th>Status</th><th>Fee</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{textAlign:'center',padding:'2rem'}}><div className="spinner" style={{width:24,height:24,border:'3px solid var(--border)',borderTopColor:'var(--primary)',margin:'0 auto'}} /></td></tr>
              ) : appointments.map(a => (
                <tr key={a._id}>
                  <td style={{fontSize:14}}>{a.patient?.name||'—'}</td>
                  <td style={{fontSize:14}}>{a.doctor?.name||'—'}</td>
                  <td style={{fontSize:13}}>
                    {format(new Date(a.date),'MMM d, yyyy')}<br/>
                    <span style={{color:'var(--text-muted)'}}>{a.timeSlot}</span>
                  </td>
                  <td><span className="badge badge-gray" style={{textTransform:'capitalize'}}>{a.type}</span></td>
                  <td>{statusBadge(a.status)}</td>
                  <td style={{fontSize:13}}>₹{a.fee||0}</td>
                </tr>
              ))}
              {!loading && appointments.length===0 && (
                <tr><td colSpan={6} style={{textAlign:'center',color:'var(--text-muted)',padding:'2rem'}}>No appointments found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
