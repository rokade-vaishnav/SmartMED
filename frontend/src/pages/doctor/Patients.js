// Doctor Patients Page
import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { User } from 'lucide-react';

export function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/doctors/my-patients').then(r => setPatients(r.data.data||[])).finally(() => setLoading(false));
  }, []);
  if (loading) return <div style={{display:'flex',justifyContent:'center',padding:'3rem'}}><div className="spinner" style={{width:32,height:32,border:'3px solid var(--border)',borderTopColor:'var(--primary)'}} /></div>;
  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">My Patients</h1><p className="page-subtitle">{patients.length} patients seen</p></div>
      </div>
      {patients.length === 0 ? (
        <div className="card" style={{textAlign:'center',padding:'3rem'}}>
          <User size={48} style={{opacity:0.2,margin:'0 auto 1rem'}} />
          <p style={{color:'var(--text-muted)'}}>No patients yet. Confirm appointments to see patients here.</p>
        </div>
      ) : (
        <div className="grid-3">
          {patients.map(p => (
            <div key={p._id} className="card card-hover">
              <div className="flex items-center gap-3">
                <div className="avatar" style={{width:48,height:48,fontSize:18,background:'var(--primary-light)',color:'var(--primary)'}}>{p.name?.[0]||'P'}</div>
                <div>
                  <div style={{fontWeight:600}}>{p.name}</div>
                  <div style={{fontSize:13,color:'var(--text-muted)'}}>{p.email}</div>
                  <div style={{fontSize:13,color:'var(--text-muted)'}}>{p.phone}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export default DoctorPatients;
