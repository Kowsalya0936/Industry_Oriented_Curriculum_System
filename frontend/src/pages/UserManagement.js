import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', department: '' });
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/users');
      setUsers(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', email: '', password: '', role: 'student', department: '' });
    setShowModal(true); setError('');
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({ name: user.name, email: user.email, password: '', role: user.role, department: user.department || '' });
    setShowModal(true); setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      if (editing) {
        const res = await axios.put(`/api/users/${editing._id}`, form);
        setUsers(us => us.map(u => u._id === editing._id ? res.data : u));
      } else {
        const res = await axios.post('/api/users', form);
        setUsers(us => [res.data, ...us]);
      }
      setShowModal(false);
      setSuccess(editing ? 'User updated!' : 'User created!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Error saving user'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await axios.delete(`/api/users/${id}`);
      setUsers(us => us.filter(u => u._id !== id));
      setSuccess('User deleted'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError('Delete failed'); }
  };

  const filtered = users.filter(u => {
    const matchRole = filter === 'all' || u.role === filter;
    const matchSearch = u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const counts = { all: users.length, admin: users.filter(u=>u.role==='admin').length, faculty: users.filter(u=>u.role==='faculty').length, student: users.filter(u=>u.role==='student').length, hr: users.filter(u=>u.role==='hr').length };

  const badgeClass = { admin: 'badge-admin', faculty: 'badge-faculty', student: 'badge-student', hr: 'badge-hr' };
  const roleLabel = { admin: 'Admin', faculty: 'Faculty', student: 'Student', hr: 'HR/Reviewer' };

  if (loading) return <Layout title="User Management"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  return (
    <Layout title="User Management" subtitle="Manage all system users and their roles">
      {success && <div className="alert alert-success alert-custom mb-3">{success}</div>}
      {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}

      <div className="row g-3 mb-4">
        {Object.entries(counts).filter(([k]) => k !== 'all').map(([role, count]) => (
          <div className="col-md-3 col-sm-6" key={role}>
            <div className={`stat-card ${role === 'admin' ? 'purple' : role === 'faculty' ? 'blue' : role === 'student' ? 'green' : 'amber'}`}>
              <div className={`stat-icon ${role === 'admin' ? 'purple' : role === 'faculty' ? 'blue' : role === 'student' ? 'green' : 'amber'}`}>
                <i className={`fas ${role === 'admin' ? 'fa-shield-alt' : role === 'faculty' ? 'fa-chalkboard-teacher' : role === 'student' ? 'fa-user-graduate' : 'fa-briefcase'}`}></i>
              </div>
              <div><div className="stat-value">{count}</div><div className="stat-label">{roleLabel[role]}s</div></div>
            </div>
          </div>
        ))}
      </div>

      <div className="card-custom mb-3">
        <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between">
          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input type="text" className="form-control form-control-custom" placeholder="Search users..." style={{width:220}}
              value={search} onChange={e => setSearch(e.target.value)} />
            {['all','admin','faculty','student','hr'].map(r => (
              <button key={r} className={`btn btn-sm ${filter === r ? 'btn-primary-custom' : ''}`}
                style={filter !== r ? {border:'1px solid #e5e7eb',borderRadius:'8px',fontSize:'0.8rem',color:'#374151',background:'#fff'} : {fontSize:'0.8rem'}}
                onClick={() => setFilter(r)}>
                {r === 'all' ? `All (${counts.all})` : `${roleLabel[r]} (${counts[r]})`}
              </button>
            ))}
          </div>
          <button className="btn btn-accent-custom" onClick={openCreate}>
            <i className="fas fa-user-plus me-2"></i>Add User
          </button>
        </div>
      </div>

      <div className="card-custom">
        {filtered.length === 0 ? (
          <div className="empty-state"><i className="fas fa-users"></i><p>No users found</p></div>
        ) : (
          <div className="table-responsive">
            <table className="table table-custom mb-0">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div style={{width:34,height:34,background:'linear-gradient(135deg,#1e3a5f,#2d5a8e)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700,fontSize:'0.78rem',flexShrink:0}}>
                          {u.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2)}
                        </div>
                        <div>
                          <div style={{fontWeight:600,fontSize:'0.875rem'}}>{u.name}</div>
                          <div style={{fontSize:'0.75rem',color:'#9ca3af'}}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`badge-custom ${badgeClass[u.role]}`}>{roleLabel[u.role]}</span></td>
                    <td style={{fontSize:'0.875rem',color:'#6b7280'}}>{u.department || '—'}</td>
                    <td style={{fontSize:'0.82rem',color:'#9ca3af'}}>{new Date(u.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <button className="btn btn-sm" style={{background:'#eff6ff',color:'#1d4ed8',border:'none',borderRadius:'6px',fontWeight:600,fontSize:'0.78rem'}} onClick={() => openEdit(u)}>
                          <i className="fas fa-edit"></i>
                        </button>
                        <button className="btn btn-sm" style={{background:'#fee2e2',color:'#991b1b',border:'none',borderRadius:'6px'}} onClick={() => handleDelete(u._id)}>
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal show d-block" style={{background:'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editing ? 'Edit User' : 'Add New User'}</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Full Name *</label>
                      <input required className="form-control form-control-custom" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Email *</label>
                      <input required type="email" className="form-control form-control-custom" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Role *</label>
                      <select className="form-select form-control-custom" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                        <option value="admin">Admin</option>
                        <option value="faculty">Faculty</option>
                        <option value="student">Student</option>
                        <option value="hr">HR / Industry Reviewer</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Department</label>
                      <input className="form-control form-control-custom" value={form.department} onChange={e => setForm({...form, department: e.target.value})} />
                    </div>
                    {!editing && (
                      <div className="col-12">
                        <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Password *</label>
                        <input required type="password" className="form-control form-control-custom" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                      </div>
                    )}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn" style={{borderRadius:'8px'}} onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom">{editing ? 'Update' : 'Create User'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
