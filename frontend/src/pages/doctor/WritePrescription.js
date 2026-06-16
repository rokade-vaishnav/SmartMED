import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

const emptyMed = () => ({ name:'', dosage:'', frequency:'', duration:'', instructions:'' });

export default function WritePrescription() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [patientId, setPatientId] = useState(params.get('patient')||'');
  const [appointmentId] = useState(params.get('appointment')||'');
  const [medicines, setMedicines] = useState([emptyMed()]);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [saving, setSaving] = useState(false);

  const updateMed = (i, k, v) => setMedicines(prev => prev.map((m, idx) => idx===i ? {...m,[k]:v} : m));
  const addMed = () => setMedicines(prev => [...prev, emptyMed()]);
  const removeMed = (i) => setMedicines(prev => prev.filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientId) { toast.error('Patient ID is required'); return; }
    const invalid = medicines.some(m => !m.name || !m.dosage || !m.frequency || !m.duration);
    if (invalid) { toast.error('Please fill all medicine fields'); return; }
    setSaving(true);
    try {
      await api.post('/prescriptions', { patientId, appointmentId: appointmentId||undefined, medicines, diagnosis, notes, validUntil: validUntil||undefined });
      toast.success('Prescription created successfully');
      navigate('/doctor/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create prescription');
    } finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Write Prescription</h1>
          <p className="page-subtitle">Create a digital prescription for your patient</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card mb-6">
          <h3 style={{ fontSize:15,fontWeight:600,marginBottom:'1rem' }}>Patient & Diagnosis</h3>
          <div className="form-group">
            <label className="form-label">Patient ID / User ID</label>
            <input className="form-input" value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="Patient's User ID" required />
            <div style={{ fontSize:12,color:'var(--text-muted)',marginTop:4 }}>Tip: This is auto-filled when you click Rx from the appointments table.</div>
          </div>
          <div className="form-group">
            <label className="form-label">Diagnosis</label>
            <input className="form-input" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} placeholder="e.g. Acute Pharyngitis, Type 2 Diabetes" />
          </div>
          <div className="grid-2" style={{ gap:'1rem' }}>
            <div className="form-group">
              <label className="form-label">Valid Until (optional)</label>
              <input className="form-input" type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Medicines */}
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontSize:15,fontWeight:600 }}>Medicines ({medicines.length})</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addMed}><Plus size={14} /> Add Medicine</button>
          </div>

          {medicines.map((m, i) => (
            <div key={i} style={{ padding:'1.25rem',border:'1px solid var(--border)',borderRadius:10,marginBottom:12,background:'var(--bg)' }}>
              <div className="flex items-center justify-between mb-3">
                <span style={{ fontSize:13,fontWeight:600,color:'var(--text-muted)' }}>Medicine {i+1}</span>
                {medicines.length > 1 && (
                  <button type="button" onClick={() => removeMed(i)} style={{ background:'none',border:'none',color:'var(--danger)',cursor:'pointer',padding:4 }}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              <div className="grid-2" style={{ gap:'0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Medicine Name</label>
                  <input className="form-input" value={m.name} onChange={e => updateMed(i,'name',e.target.value)} placeholder="e.g. Amoxicillin" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Dosage</label>
                  <input className="form-input" value={m.dosage} onChange={e => updateMed(i,'dosage',e.target.value)} placeholder="e.g. 500mg" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Frequency</label>
                  <select className="form-input form-select" value={m.frequency} onChange={e => updateMed(i,'frequency',e.target.value)} required>
                    <option value="">Select frequency</option>
                    <option value="Once daily">Once daily</option>
                    <option value="Twice daily">Twice daily</option>
                    <option value="3 times a day">3 times a day</option>
                    <option value="4 times a day">4 times a day</option>
                    <option value="Every 6 hours">Every 6 hours</option>
                    <option value="Every 8 hours">Every 8 hours</option>
                    <option value="As needed">As needed (SOS)</option>
                    <option value="At bedtime">At bedtime</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Duration</label>
                  <input className="form-input" value={m.duration} onChange={e => updateMed(i,'duration',e.target.value)} placeholder="e.g. 5 days, 2 weeks" required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Instructions</label>
                <input className="form-input" value={m.instructions} onChange={e => updateMed(i,'instructions',e.target.value)} placeholder="e.g. After meals, avoid alcohol" />
              </div>
            </div>
          ))}
        </div>

        {/* Notes */}
        <div className="card mb-6">
          <h3 style={{ fontSize:15,fontWeight:600,marginBottom:'1rem' }}>Doctor's Notes</h3>
          <textarea className="form-input" rows={3} value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Additional advice, follow-up instructions, lifestyle recommendations…" style={{ resize:'vertical' }} />
        </div>

        <button type="submit" className="btn btn-primary btn-lg w-full" disabled={saving}>
          {saving ? <><span className="spinner" />Creating Prescription…</> : '📋 Create Prescription'}
        </button>
      </form>
    </div>
  );
}
