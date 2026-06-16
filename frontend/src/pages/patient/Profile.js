import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({});
  const [userForm, setUserForm] = useState({ name: user?.name||'', phone: user?.phone||'', address: user?.address||{} });
  const [patientForm, setPatientForm] = useState({ bloodGroup:'unknown', gender:'', dateOfBirth:'', allergies:'', chronicConditions:'', height:'', weight:'', emergencyContact:{ name:'', relationship:'', phone:'' } });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/patients/profile').then(r => {
      const p = r.data.data;
      if (p) {
        setProfile(p);
        setPatientForm({
          bloodGroup: p.bloodGroup||'unknown', gender: p.gender||'', height: p.height||'', weight: p.weight||'',
          dateOfBirth: p.dateOfBirth ? p.dateOfBirth.split('T')[0] : '',
          allergies: (p.allergies||[]).join(', '),
          chronicConditions: (p.chronicConditions||[]).join(', '),
          emergencyContact: p.emergencyContact||{ name:'',relationship:'',phone:'' }
        });
      }
    });
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const [u] = await Promise.all([
        api.put('/users/profile', userForm),
        api.put('/patients/profile', {
          ...patientForm,
          allergies: patientForm.allergies.split(',').map(s=>s.trim()).filter(Boolean),
          chronicConditions: patientForm.chronicConditions.split(',').map(s=>s.trim()).filter(Boolean),
        })
      ]);
      updateUser(u.data.data);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const set = (key, val) => setUserForm(f => ({ ...f, [key]: val }));
  const setP = (key, val) => setPatientForm(f => ({ ...f, [key]: val }));
  const setEC = (key, val) => setPatientForm(f => ({ ...f, emergencyContact: { ...f.emergencyContact, [key]: val } }));

  const initials = user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2)||'U';

  return (
    <div style={{ maxWidth: 700 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal and medical information</p>
        </div>
        <button className="btn btn-primary" onClick={saveProfile} disabled={saving}>
          {saving ? <><span className="spinner" />Saving…</> : 'Save Changes'}
        </button>
      </div>

      {/* Avatar */}
      <div className="card mb-6" style={{ display:'flex',alignItems:'center',gap:'1.5rem' }}>
        <div className="avatar" style={{ width:80,height:80,fontSize:28,background:'var(--primary-light)',color:'var(--primary)' }}>{initials}</div>
        <div>
          <div style={{ fontWeight:600,fontSize:18 }}>{user?.name}</div>
          <div style={{ color:'var(--text-muted)',fontSize:14,textTransform:'capitalize' }}>{user?.role}</div>
          <div style={{ fontSize:13,color:'var(--text-muted)',marginTop:2 }}>{user?.email}</div>
        </div>
      </div>

      {/* Personal info */}
      <div className="card mb-6">
        <h3 style={{ fontSize:15,fontWeight:600,marginBottom:'1rem' }}>Personal Information</h3>
        <div className="grid-2" style={{ gap:'1rem' }}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={userForm.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-input" value={userForm.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Address</label>
          <input className="form-input" value={userForm.address?.street||''} onChange={e => set('address', {...userForm.address, street: e.target.value})} placeholder="Street address" />
        </div>
        <div className="grid-2" style={{ gap:'1rem' }}>
          <div className="form-group">
            <label className="form-label">City</label>
            <input className="form-input" value={userForm.address?.city||''} onChange={e => set('address', {...userForm.address, city: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">State</label>
            <input className="form-input" value={userForm.address?.state||''} onChange={e => set('address', {...userForm.address, state: e.target.value})} />
          </div>
        </div>
      </div>

      {/* Medical info */}
      <div className="card mb-6">
        <h3 style={{ fontSize:15,fontWeight:600,marginBottom:'1rem' }}>Medical Information</h3>
        <div className="grid-2" style={{ gap:'1rem' }}>
          <div className="form-group">
            <label className="form-label">Date of Birth</label>
            <input className="form-input" type="date" value={patientForm.dateOfBirth} onChange={e => setP('dateOfBirth', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Gender</label>
            <select className="form-input form-select" value={patientForm.gender} onChange={e => setP('gender', e.target.value)}>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Blood Group</label>
            <select className="form-input form-select" value={patientForm.bloodGroup} onChange={e => setP('bloodGroup', e.target.value)}>
              {['unknown','A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Height (cm)</label>
            <input className="form-input" type="number" value={patientForm.height} onChange={e => setP('height', e.target.value)} placeholder="170" />
          </div>
          <div className="form-group">
            <label className="form-label">Weight (kg)</label>
            <input className="form-input" type="number" value={patientForm.weight} onChange={e => setP('weight', e.target.value)} placeholder="65" />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Allergies (comma-separated)</label>
          <input className="form-input" value={patientForm.allergies} onChange={e => setP('allergies', e.target.value)} placeholder="Penicillin, Peanuts, Latex" />
        </div>
        <div className="form-group">
          <label className="form-label">Chronic Conditions (comma-separated)</label>
          <input className="form-input" value={patientForm.chronicConditions} onChange={e => setP('chronicConditions', e.target.value)} placeholder="Diabetes, Hypertension" />
        </div>
      </div>

      {/* Emergency contact */}
      <div className="card">
        <h3 style={{ fontSize:15,fontWeight:600,marginBottom:'1rem' }}>Emergency Contact</h3>
        <div className="grid-2" style={{ gap:'1rem' }}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input className="form-input" value={patientForm.emergencyContact.name} onChange={e => setEC('name', e.target.value)} placeholder="Contact name" />
          </div>
          <div className="form-group">
            <label className="form-label">Relationship</label>
            <input className="form-input" value={patientForm.emergencyContact.relationship} onChange={e => setEC('relationship', e.target.value)} placeholder="Spouse, Parent, Friend" />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-input" value={patientForm.emergencyContact.phone} onChange={e => setEC('phone', e.target.value)} placeholder="+91 98765 43210" />
          </div>
        </div>
      </div>
    </div>
  );
}
