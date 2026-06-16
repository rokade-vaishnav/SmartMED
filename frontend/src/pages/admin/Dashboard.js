import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Users, Stethoscope, Calendar, DollarSign } from 'lucide-react';

const COLORS = ['#0EA5E9','#10B981','#F59E0B','#EF4444','#8B5CF6'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:300}}>
    <div className="spinner" style={{width:32,height:32,border:'3px solid var(--border)',borderTopColor:'var(--primary)'}} /></div>;

  const statCards = [
    { label:'Total Users',        value: stats?.totalUsers||0,        icon:Users,       color:'#0EA5E9',bg:'#E0F2FE' },
    { label:'Doctors',            value: stats?.totalDoctors||0,       icon:Stethoscope, color:'#10B981',bg:'#D1FAE5' },
    { label:'Total Appointments', value: stats?.totalAppointments||0,  icon:Calendar,    color:'#8B5CF6',bg:'#EDE9FE' },
    { label:'Total Revenue',      value:`₹${(stats?.totalRevenue||0).toLocaleString()}`, icon:DollarSign, color:'#F59E0B', bg:'#FEF3C7' },
  ];

  const pieData = (stats?.appointmentsByStatus||[]).map(s => ({ name: s._id, value: s.count }));

  const revenueData = (stats?.monthlyRevenue||[]).map(d => ({ day: `Day ${d._id}`, amount: d.amount }));

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Admin Dashboard</h1><p className="page-subtitle">System overview and analytics</p></div>
      </div>

      <div className="stats-grid">
        {statCards.map(s => (
          <div key={s.label} className="stat-card">
            <div className="flex items-center justify-between">
              <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
              <div style={{width:48,height:48,borderRadius:12,background:s.bg,display:'flex',alignItems:'center',justifyContent:'center'}}>
                <s.icon size={22} color={s.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{gap:'1.5rem'}}>
        {/* Revenue chart */}
        <div className="card">
          <h3 style={{fontSize:15,fontWeight:600,marginBottom:'1.5rem'}}>Revenue (Last 30 Days)</h3>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={revenueData}>
                <XAxis dataKey="day" tick={{ fontSize:11 }} />
                <YAxis tick={{ fontSize:11 }} />
                <Tooltip formatter={v=>`₹${v}`} />
                <Bar dataKey="amount" fill="#0EA5E9" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div style={{textAlign:'center',padding:'3rem',color:'var(--text-muted)'}}>No revenue data yet</div>}
        </div>

        {/* Appointment status pie */}
        <div className="card">
          <h3 style={{fontSize:15,fontWeight:600,marginBottom:'1.5rem'}}>Appointments by Status</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({name,value})=>`${name}:${value}`} labelLine={false}>
                  {pieData.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <div style={{textAlign:'center',padding:'3rem',color:'var(--text-muted)'}}>No appointment data yet</div>}
        </div>
      </div>

      {/* Today stat */}
      <div className="card mt-6" style={{background:'linear-gradient(135deg,#0F172A,#1E3A5F)',color:'white',border:'none'}}>
        <div className="flex items-center justify-between">
          <div>
            <div style={{fontSize:14,opacity:0.7,marginBottom:4}}>Today's Appointments</div>
            <div style={{fontSize:48,fontWeight:700,lineHeight:1}}>{stats?.todayAppointments||0}</div>
          </div>
          <Calendar size={64} style={{opacity:0.15}} />
        </div>
      </div>
    </div>
  );
}
