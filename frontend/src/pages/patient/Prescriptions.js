import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { format } from 'date-fns';
import { FileText, Pill, Download } from 'lucide-react';

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/prescriptions').then(r => {
      const data = r.data.data || [];
      setPrescriptions(data);
      if (data.length > 0) setSelected(data[0]);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:300}}>
    <div className="spinner" style={{width:32,height:32,border:'3px solid var(--border)',borderTopColor:'var(--primary)'}} /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Prescriptions</h1>
          <p className="page-subtitle">{prescriptions.length} prescriptions found</p>
        </div>
      </div>

      {prescriptions.length === 0 ? (
        <div className="card" style={{ textAlign:'center',padding:'3rem' }}>
          <FileText size={48} style={{ opacity:0.2,margin:'0 auto 1rem' }} />
          <p style={{ color:'var(--text-muted)' }}>No prescriptions yet</p>
        </div>
      ) : (
        <div className="grid-2" style={{ alignItems:'start' }}>
          {/* List */}
          <div style={{ display:'flex',flexDirection:'column',gap:8 }}>
            {prescriptions.map(p => (
              <div key={p._id} onClick={() => setSelected(p)}
                className="card" style={{ cursor:'pointer',padding:'1rem',
                  borderColor: selected?._id === p._id ? 'var(--primary)' : 'var(--border)',
                  background: selected?._id === p._id ? 'var(--primary-light)' : 'white' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <div style={{ fontWeight:600,fontSize:14 }}>Dr. {p.doctor?.name}</div>
                    <div style={{ fontSize:12,color:'var(--text-muted)',marginTop:2 }}>
                      {p.createdAt && format(new Date(p.createdAt),'MMM d, yyyy')}
                    </div>
                  </div>
                  <div>
                    <span className={`badge ${p.isActive ? 'badge-success' : 'badge-gray'}`}>
                      {p.isActive ? 'Active' : 'Expired'}
                    </span>
                  </div>
                </div>
                {p.diagnosis && <div style={{ fontSize:12,color:'var(--text-muted)',marginTop:4 }}>Dx: {p.diagnosis}</div>}
                <div style={{ fontSize:12,color:'var(--text-muted)',marginTop:2 }}>{p.medicines?.length} medicine(s)</div>
              </div>
            ))}
          </div>

          {/* Detail */}
          {selected && (
            <div className="card" style={{ position:'sticky',top:80 }}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 style={{ fontSize:16,fontWeight:600 }}>Prescription Detail</h3>
                  <p style={{ fontSize:13,color:'var(--text-muted)' }}>
                    {selected.createdAt && format(new Date(selected.createdAt),'MMMM d, yyyy')}
                  </p>
                </div>
                <button className="btn btn-outline btn-sm"><Download size={14} /> PDF</button>
              </div>

              <div style={{ background:'var(--bg)',borderRadius:8,padding:'12px',marginBottom:'1rem' }}>
                <div style={{ fontSize:13,fontWeight:500,marginBottom:4 }}>Prescribing Doctor</div>
                <div style={{ fontSize:14 }}>Dr. {selected.doctor?.name}</div>
              </div>

              {selected.diagnosis && (
                <div style={{ marginBottom:'1rem' }}>
                  <div style={{ fontSize:12,fontWeight:600,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:4 }}>Diagnosis</div>
                  <div style={{ fontSize:14 }}>{selected.diagnosis}</div>
                </div>
              )}

              <div>
                <div style={{ fontSize:12,fontWeight:600,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:8 }}>
                  Medicines ({selected.medicines?.length})
                </div>
                {selected.medicines?.map((m, i) => (
                  <div key={i} style={{ display:'flex',gap:12,padding:'10px 0',borderBottom:'1px solid var(--border)' }}>
                    <div style={{ width:32,height:32,borderRadius:8,background:'#EDE9FE',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                      <Pill size={16} color="#8B5CF6" />
                    </div>
                    <div>
                      <div style={{ fontWeight:600,fontSize:14 }}>{m.name} <span style={{ fontWeight:400,color:'var(--text-muted)' }}>{m.dosage}</span></div>
                      <div style={{ fontSize:13,color:'var(--text-muted)' }}>{m.frequency} for {m.duration}</div>
                      {m.instructions && <div style={{ fontSize:12,color:'var(--text-muted)' }}>📝 {m.instructions}</div>}
                    </div>
                  </div>
                ))}
              </div>

              {selected.notes && (
                <div style={{ marginTop:'1rem',background:'#FEF9C3',borderRadius:8,padding:'10px',fontSize:13 }}>
                  <strong>Doctor's Note:</strong> {selected.notes}
                </div>
              )}

              {selected.validUntil && (
                <div style={{ marginTop:'1rem',fontSize:12,color:'var(--text-muted)' }}>
                  Valid until: {format(new Date(selected.validUntil),'MMM d, yyyy')}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
