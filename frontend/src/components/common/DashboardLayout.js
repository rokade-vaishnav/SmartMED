import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Calendar, Users, FileText, Brain, CreditCard,
  Upload, User, Stethoscope, Menu, X, LogOut, Bell, ChevronRight
} from 'lucide-react';

const navConfig = {
  patient: [
    { to: '/patient',              label: 'Dashboard',      icon: LayoutDashboard, end: true },
    { to: '/patient/doctors',      label: 'Find Doctors',   icon: Stethoscope },
    { to: '/patient/appointments', label: 'Appointments',   icon: Calendar },
    { to: '/patient/prescriptions',label: 'Prescriptions',  icon: FileText },
    { to: '/patient/records',      label: 'Medical Records',icon: Upload },
    { to: '/patient/ai',           label: 'AI Assistant',   icon: Brain },
    { to: '/patient/profile',      label: 'Profile',        icon: User },
  ],
  doctor: [
    { to: '/doctor',                    label: 'Dashboard',       icon: LayoutDashboard, end: true },
    { to: '/doctor/appointments',       label: 'Appointments',    icon: Calendar },
    { to: '/doctor/patients',           label: 'My Patients',     icon: Users },
    { to: '/doctor/prescriptions/new',  label: 'Write Rx',        icon: FileText },
    { to: '/doctor/profile',            label: 'Profile',         icon: User },
  ],
  admin: [
    { to: '/admin',              label: 'Dashboard',    icon: LayoutDashboard, end: true },
    { to: '/admin/users',        label: 'Users',        icon: Users },
    { to: '/admin/appointments', label: 'Appointments', icon: Calendar },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const navItems = navConfig[user?.role] || navConfig.patient;

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const handleLogout = () => { logout(); navigate('/login'); };

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: '22px', color: '#0EA5E9', letterSpacing: '-0.5px' }}>
          ⚕️ SmartMed
        </div>
        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Healthcare Platform
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
        {navItems.map(item => (
          <NavLink
            key={item.to} to={item.to} end={item.end}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="flex items-center gap-3" style={{ padding: '10px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)' }}>
          <div className="avatar" style={{ width: 36, height: 36, fontSize: 13, flexShrink: 0, background: 'rgba(14,165,233,0.3)', color: '#7DD3FC' }}>{initials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'capitalize' }}>{user?.role}</div>
          </div>
          <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '4px' }}
            title="Logout"><LogOut size={16} /></button>
        </div>
      </div>
    </>
  );

  return (
    <div className="app-layout">
      {/* Desktop sidebar */}
      <div className="sidebar"><SidebarContent /></div>

      {/* Mobile overlay */}
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }} />}
      <div className={`sidebar${sidebarOpen ? ' open' : ''}`} style={{ zIndex: 100 }}><SidebarContent /></div>

      {/* Main */}
      <div className="main-content">
        {/* Topbar */}
        <div style={{ background: 'white', borderBottom: '1px solid var(--border)', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
          <button className="btn btn-outline btn-sm" style={{ display: 'none' }} onClick={() => setSidebarOpen(true)}
            id="menu-btn"><Menu size={18} /></button>
          <div />
          <div className="flex items-center gap-3">
            <button className="btn btn-outline btn-sm" style={{ padding: '8px' }} title="Notifications">
              <Bell size={18} />
            </button>
            <div className="avatar" style={{ width: 36, height: 36, fontSize: 13, background: 'var(--primary-light)', color: 'var(--primary)' }}>
              {initials}
            </div>
          </div>
        </div>

        {/* Page content */}
        <div style={{ padding: '2rem' }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
