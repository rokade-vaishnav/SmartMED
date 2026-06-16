import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const emptySlot = () => ({ day:'Mon', startTime:'09:00', endTime:'13:00', isAvailable:true });

export default function DoctorProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ specialization:'', experience:'', hospital:'', department:'', consultationFee:'', bio:'', languages:'', qualifications:'' });
  const [slots, setSlots] = useState([emptySlot()]);
  const [saving, setSaving] = useState(false);

useEffect(() => {
  if (!user?._id) return;

  api.get(`/doctors/${user._id}`)
    .then(r => {
      const d = r.data.data;

      if (d) {
        setForm({
          specialization: d.specialization || '',
          experience: d.experience || '',
          hospital: d.hospital || '',
          department: d.department || '',
          consultationFee: d.consultationFee || '',
          bio: d.bio || '',
          languages: (d.languages || []).join(', '),
          qualifications: (d.qualifications || []).join(', ')
        });

        if (d.slots?.length) setSlots(d.slots);
      }
    })
    .catch(err => {
      console.error('Doctor profile load failed:', err);
    });

}, [user]);

  const save = async () => {
    setSaving(true);
    try {
      await Promise.all([
        api.put('/doctors/profile', {
          ...form,
          languages: form.languages.split(',').map(s=>s.trim()).filter(Boolean),
          qualifications: form.qualifications.split(',').map(s=>s.trim()).filter(Boolean),
          slots
        }),
        api.put('/users/profile', { name: user.name, phone: user.phone })
      ]);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const updateSlot = (i, k, v) => setSlots(prev => prev.map((s,idx) => idx===i ? {...s,[k]:v} : s));

  return (
    <div style={{ maxWidth: 700 }}>
      <div className="page-header">
        <div><h1 className="page-title">Doctor Profile</h1><p className="page-subtitle">Manage your professional information and availability</p></div>
        <button className="btn btn-primary" onClick={save} disabled={saving}>
          {saving ? <><span className="spinner" />Saving…</> : 'Save Profile'}
        </button>
      </div>

      <div className="card mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="avatar" style={{width:72,height:72,fontSize:26,background:'var(--primary-light)',color:'var(--primary)'}}>
            {user.name?.[0]}
          </div>
          <div>
            <div style={{fontSize:18,fontWeight:600}}>{user.name}</div>
            <div style={{color:'var(--primary)',fontWeight:500}}>{form.specialization}</div>
          </div>
        </div>
        <div className="grid-2" style={{gap:'1rem'}}>
          {[['specialization','Specialization','e.g. Cardiologist'],['experience','Experience (years)','12'],['hospital','Hospital / Clinic','City Hospital'],['department','Department','Cardiology'],['consultationFee','Consultation Fee (₹)','800']].map(([k,l,p]) => (
            <div key={k} className="form-group">
              <label className="form-label">{l}</label>
              <input className="form-input" value={form[k]} onChange={e=>set(k,e.target.value)} placeholder={p} />
            </div>
          ))}
        </div>
        <div className="form-group">
          <label className="form-label">Bio</label>
          <textarea className="form-input" rows={3} value={form.bio} onChange={e=>set('bio',e.target.value)} placeholder="Brief professional bio…" style={{resize:'vertical'}} />
        </div>
        <div className="grid-2" style={{gap:'1rem'}}>
          <div className="form-group">
            <label className="form-label">Qualifications (comma-separated)</label>
            <input className="form-input" value={form.qualifications} onChange={e=>set('qualifications',e.target.value)} placeholder="MBBS, MD, DM" />
          </div>
          <div className="form-group">
            <label className="form-label">Languages (comma-separated)</label>
            <input className="form-input" value={form.languages} onChange={e=>set('languages',e.target.value)} placeholder="English, Hindi, Tamil" />
          </div>
        </div>
      </div>

      {/* Availability slots */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 style={{fontSize:15,fontWeight:600}}>Availability Slots</h3>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSlots(prev=>[...prev,emptySlot()])}><Plus size={14}/> Add Slot</button>
        </div>
        {slots.map((s,i) => (
          <div key={i} style={{display:'flex',gap:8,alignItems:'center',marginBottom:8,flexWrap:'wrap'}}>
            <select className="form-input form-select" style={{width:90}} value={s.day} onChange={e=>updateSlot(i,'day',e.target.value)}>
              {DAYS.map(d=><option key={d}>{d}</option>)}
            </select>
            <input type="time" className="form-input" style={{width:120}} value={s.startTime} onChange={e=>updateSlot(i,'startTime',e.target.value)} />
            <span style={{color:'var(--text-muted)',fontSize:13}}>to</span>
            <input type="time" className="form-input" style={{width:120}} value={s.endTime} onChange={e=>updateSlot(i,'endTime',e.target.value)} />
            <label style={{display:'flex',alignItems:'center',gap:6,fontSize:13,cursor:'pointer'}}>
              <input type="checkbox" checked={s.isAvailable} onChange={e=>updateSlot(i,'isAvailable',e.target.checked)} /> Available
            </label>
            {slots.length>1 && (
              <button type="button" onClick={()=>setSlots(prev=>prev.filter((_,idx)=>idx!==i))} style={{background:'none',border:'none',color:'var(--danger)',cursor:'pointer',padding:4}}>
                <Trash2 size={16}/>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
