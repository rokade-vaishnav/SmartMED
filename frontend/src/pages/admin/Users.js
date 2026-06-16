import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [total, setTotal] = useState(0);

  const fetchUsers = async () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (roleFilter) params.role = roleFilter;
    const { data } = await api.get('/admin/users', { params });
    setUsers(data.data||[]);
    setTotal(data.total||0);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, [roleFilter]);

  const toggleStatus = async (id) => {
    try {
      const { data } = await api.put(`/admin/users/${id}/toggle`);
      setUsers(prev => prev.map(u => u._id===id ? {...u, isActive: data.data.isActive} : u));
      toast.success(data.message);
    } catch { toast.error('Action failed'); }
  };

  const roleBadge = (r) => {
    const m = { patient:'badge-info', doctor:'badge-success', admin:'badge-danger', pharmacist:'badge-purple' };
    return <span className={`badge ${m[r]||'badge-gray'}`}>{r}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">User Management</h1><p className="page-subtitle">{total} total users</p></div>
      </div>

      <div className="card mb-6">
        <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
          <div style={{flex:1,minWidth:200,position:'relative'}}>
            <Search size={16} style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-muted)'}} />
            <input className="form-input" style={{paddingLeft:38}} placeholder="Search by name…"
              value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&fetchUsers()} />
          </div>
          <select className="form-input form-select" style={{width:160}} value={roleFilter} onChange={e=>setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            {['patient','doctor','admin','pharmacist'].map(r=><option key={r} value={r}>{r}</option>)}
          </select>
          <button className="btn btn-primary" onClick={fetchUsers}>Search</button>
        </div>
      </div>

      <div className="card" style={{padding:0}}>
        <div className="table-container">
          <table>
            <thead>
              <tr><th>User</th><th>Role</th><th>Phone</th><th>Joined</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{textAlign:'center',padding:'2rem'}}><div className="spinner" style={{width:24,height:24,border:'3px solid var(--border)',borderTopColor:'var(--primary)',margin:'0 auto'}} /></td></tr>
              ) : users.map(u => (
                <tr key={u._id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="avatar" style={{width:32,height:32,fontSize:12,background:'var(--primary-light)',color:'var(--primary)'}}>{u.name?.[0]}</div>
                      <div>
                        <div style={{fontWeight:500,fontSize:14}}>{u.name}</div>
                        <div style={{fontSize:12,color:'var(--text-muted)'}}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{roleBadge(u.role)}</td>
                  <td style={{fontSize:13,color:'var(--text-muted)'}}>{u.phone||'—'}</td>
                  <td style={{fontSize:13,color:'var(--text-muted)'}}>{u.createdAt&&format(new Date(u.createdAt),'MMM d, yyyy')}</td>
                  <td><span className={`badge ${u.isActive?'badge-success':'badge-danger'}`}>{u.isActive?'Active':'Inactive'}</span></td>
                  <td>
                    <button onClick={() => toggleStatus(u._id)} className={`btn btn-sm ${u.isActive?'btn-danger':'btn-secondary'}`}>
                      {u.isActive?'Deactivate':'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && users.length===0 && (
                <tr><td colSpan={6} style={{textAlign:'center',color:'var(--text-muted)',padding:'2rem'}}>No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
