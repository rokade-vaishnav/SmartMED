import React, { useState, useEffect, useRef } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Upload, FileText, Trash2, Eye, Image } from 'lucide-react';
import { format } from 'date-fns';

const TYPES = ['all','lab-report','xray','scan','prescription','discharge','vaccination','other'];

export default function MedicalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title:'', type:'lab-report', notes:'' });
  const [file, setFile] = useState(null);
  const fileRef = useRef();

  const fetchRecords = () => {
    const params = typeFilter !== 'all' ? { type: typeFilter } : {};
    api.get('/records', { params }).then(r => setRecords(r.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchRecords(); }, [typeFilter]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file'); return; }
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', form.title);
    fd.append('type', form.type);
    fd.append('notes', form.notes);
    try {
      await api.post('/records', fd, { headers: { 'Content-Type':'multipart/form-data' } });
      toast.success('Record uploaded successfully');
      setShowForm(false); setFile(null); setForm({ title:'', type:'lab-report', notes:'' });
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setUploading(false); }
  };

  const deleteRecord = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await api.delete(`/records/${id}`);
      setRecords(prev => prev.filter(r => r._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Delete failed'); }
  };

  const typeIcon = (t) => {
    if (['xray','scan'].includes(t)) return <Image size={18} />;
    return <FileText size={18} />;
  };

  const typeColors = { 'lab-report':'#0EA5E9','xray':'#8B5CF6','scan':'#06B6D4','prescription':'#10B981','discharge':'#F59E0B','vaccination':'#EF4444','other':'#6B7280' };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Medical Records</h1>
          <p className="page-subtitle">Your complete health document history</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
          <Upload size={16} /> {showForm ? 'Cancel' : 'Upload Record'}
        </button>
      </div>

      {/* Upload form */}
      {showForm && (
        <div className="card mb-6">
          <h3 style={{ fontSize:15,fontWeight:600,marginBottom:'1rem' }}>Upload New Record</h3>
          <form onSubmit={handleUpload}>
            <div className="grid-2" style={{ gap:'1rem' }}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input className="form-input" value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. Blood Test Report" required />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-input form-select" value={form.type} onChange={e => setForm(f=>({...f,type:e.target.value}))}>
                  {TYPES.filter(t=>t!=='all').map(t => <option key={t} value={t}>{t.replace('-',' ')}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <input className="form-input" value={form.notes} onChange={e => setForm(f=>({...f,notes:e.target.value}))} placeholder="Additional notes…" />
            </div>
            <div className="form-group">
              <label className="form-label">File (PDF, JPG, PNG, DOCX — max 10MB)</label>
              <div onClick={() => fileRef.current.click()}
                style={{ border:'2px dashed var(--border)',borderRadius:10,padding:'2rem',textAlign:'center',cursor:'pointer',background:'var(--bg)',transition:'border-color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor='var(--primary)'}
                onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}>
                <Upload size={32} style={{ opacity:0.3,margin:'0 auto 8px' }} />
                <div style={{ fontSize:14,color:'var(--text-muted)' }}>
                  {file ? <strong style={{ color:'var(--primary)' }}>{file.name}</strong> : 'Click to browse or drag file here'}
                </div>
              </div>
              <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" style={{ display:'none' }}
                onChange={e => setFile(e.target.files[0])} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={uploading}>
              {uploading ? <><span className="spinner" />Uploading…</> : 'Upload Record'}
            </button>
          </form>
        </div>
      )}

      {/* Filter */}
      <div style={{ display:'flex',gap:8,marginBottom:'1.5rem',flexWrap:'wrap' }}>
        {TYPES.map(t => (
          <button key={t} onClick={() => setTypeFilter(t)} className="btn btn-sm"
            style={{ background: typeFilter===t ? 'var(--primary)' : 'white',
              color: typeFilter===t ? 'white' : 'var(--text-muted)',
              border:`1px solid ${typeFilter===t ? 'var(--primary)' : 'var(--border)'}`,
              textTransform:'capitalize' }}>
            {t.replace('-',' ')}
          </button>
        ))}
      </div>

      {/* Records grid */}
      {loading ? (
        <div style={{display:'flex',justifyContent:'center',padding:'3rem'}}>
          <div className="spinner" style={{width:32,height:32,border:'3px solid var(--border)',borderTopColor:'var(--primary)'}} />
        </div>
      ) : records.length === 0 ? (
        <div className="card" style={{textAlign:'center',padding:'3rem'}}>
          <FileText size={48} style={{opacity:0.2,margin:'0 auto 1rem'}} />
          <p style={{color:'var(--text-muted)'}}>No records found</p>
        </div>
      ) : (
        <div className="grid-3">
          {records.map(r => (
            <div key={r._id} className="card card-hover">
              <div style={{ display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:12 }}>
                <div style={{ width:44,height:44,borderRadius:10,background:(typeColors[r.type]||'#6B7280')+'20',display:'flex',alignItems:'center',justifyContent:'center' }}>
                  <span style={{ color: typeColors[r.type]||'#6B7280' }}>{typeIcon(r.type)}</span>
                </div>
                <span className="badge badge-gray" style={{ fontSize:11,textTransform:'capitalize' }}>{r.type.replace('-',' ')}</span>
              </div>
              <div style={{ fontWeight:600,fontSize:14,marginBottom:4 }}>{r.title}</div>
              <div style={{ fontSize:12,color:'var(--text-muted)',marginBottom:4 }}>
                {r.date && format(new Date(r.date),'MMM d, yyyy')}
              </div>
              {r.notes && <div style={{ fontSize:12,color:'var(--text-muted)',marginBottom:8 }}>{r.notes}</div>}
              <div className="flex items-center gap-2" style={{ marginTop:12 }}>
                <a href={r.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ flex:1,justifyContent:'center' }}>
                  <Eye size={14} /> View
                </a>
                <button onClick={() => deleteRecord(r._id)} className="btn btn-danger btn-sm">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
