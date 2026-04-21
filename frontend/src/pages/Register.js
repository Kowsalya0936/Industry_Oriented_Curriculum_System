import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const label = (text) => (
  <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>{text}</label>
);

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', role: 'student',
    // Student fields
    registerNumber: '', department: '', year: '',
    // Faculty fields
    facultyId: '', specialization: '',
    // HR fields
    companyName: '', position: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    try {
      // Build payload based on role
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      };
      if (form.role === 'student') {
        payload.registerNumber = form.registerNumber;
        payload.department = form.department;
        payload.year = form.year;
      } else if (form.role === 'faculty') {
        payload.facultyId = form.facultyId;
        payload.department = form.department;
        payload.specialization = form.specialization;
      } else if (form.role === 'hr') {
        payload.companyName = form.companyName;
        payload.position = form.position;
      }

      const user = await register(payload);
      const paths = { faculty: '/faculty', student: '/student', hr: '/hr' };
      navigate(paths[user.role] || '/student');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const roleConfig = {
    student: { icon: 'fa-user-graduate', color: '#1d4ed8', bg: '#eff6ff', label: 'Student' },
    faculty: { icon: 'fa-chalkboard-teacher', color: '#7c3aed', bg: '#f5f3ff', label: 'Faculty' },
    hr: { icon: 'fa-briefcase', color: '#059669', bg: '#ecfdf5', label: 'Industry HR' },
  };
  const rc = roleConfig[form.role];

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div className="auth-logo">
          <div className="logo-icon"><i className="fas fa-graduation-cap"></i></div>
          <h2>Create Account</h2>
          <p>Join the Industry-Oriented Curriculum System</p>
        </div>

        {error && <div className="alert alert-danger alert-custom mb-3"><i className="fas fa-exclamation-circle me-2"></i>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">

            {/* ── Common Fields ── */}
            <div className="col-12">
              {label('Full Name *')}
              <input required className="form-control form-control-custom" placeholder="John Doe"
                value={form.name} onChange={set('name')} />
            </div>

            <div className="col-12">
              {label('Email Address *')}
              <input type="email" required className="form-control form-control-custom" placeholder="your@email.com"
                value={form.email} onChange={set('email')} />
            </div>

            {/* ── Role Selector ── */}
            <div className="col-12">
              {label('Select Role *')}
              <div className="d-flex gap-2">
                {Object.entries(roleConfig).map(([val, cfg]) => (
                  <button key={val} type="button"
                    onClick={() => setForm({ ...form, role: val })}
                    style={{
                      flex: 1, padding: '0.65rem 0.5rem', borderRadius: '10px',
                      border: `2px solid ${form.role === val ? cfg.color : '#e5e7eb'}`,
                      background: form.role === val ? cfg.bg : '#fff',
                      color: form.role === val ? cfg.color : '#6b7280',
                      fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem',
                      transition: 'all 0.15s'
                    }}>
                    <i className={`fas ${cfg.icon} fa-lg`}></i>
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Role Badge ── */}
            <div className="col-12">
              <div style={{ background: rc.bg, borderRadius: '8px', padding: '0.6rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <i className={`fas ${rc.icon}`} style={{ color: rc.color }}></i>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: rc.color }}>
                  {form.role === 'student' && 'Fill in your student details below'}
                  {form.role === 'faculty' && 'Fill in your faculty details below'}
                  {form.role === 'hr' && 'Fill in your company details below'}
                </span>
              </div>
            </div>

            {/* ── Student Fields ── */}
            {form.role === 'student' && (
              <>
                <div className="col-md-6">
                  {label('Register Number *')}
                  <input required className="form-control form-control-custom" placeholder="e.g. 21CS001"
                    value={form.registerNumber} onChange={set('registerNumber')} />
                </div>
                <div className="col-md-6">
                  {label('Department *')}
                  <select required className="form-select form-control-custom" value={form.department} onChange={set('department')}>
                    <option value="">Select Department</option>
                    <optgroup label="── UG Departments ──">
                      <option>Biomedical Engineering</option>
                      <option>Civil Engineering</option>
                      <option>Computer Science &amp; Design</option>
                      <option>Computer Science &amp; Engineering</option>
                      <option>Electrical &amp; Electronics Engineering</option>
                      <option>Electronics &amp; Communication Engineering</option>
                      <option>Electronics &amp; Instrumentation Engineering</option>
                      <option>Information Science &amp; Engineering</option>
                      <option>Mechanical Engineering</option>
                      <option>Mechatronics Engineering</option>
                    </optgroup>
                    <optgroup label="── Other Departments ──">
                      <option>Agricultural Engineering</option>
                      <option>Artificial Intelligence and Data Science</option>
                      <option>Artificial Intelligence and Machine Learning</option>
                      <option>Biotechnology</option>
                      <option>Computer Science &amp; Business Systems</option>
                      <option>Computer Technology</option>
                      <option>Food Technology</option>
                      <option>Fashion Technology</option>
                      <option>Information Technology</option>
                      <option>Textile Technology</option>
                    </optgroup>
                  </select>
                </div>
                <div className="col-md-6">
                  {label('Year of Study *')}
                  <select required className="form-select form-control-custom" value={form.year} onChange={set('year')}>
                    <option value="">Select Year</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
              </>
            )}

            {/* ── Faculty Fields ── */}
            {form.role === 'faculty' && (
              <>
                <div className="col-md-6">
                  {label('Faculty ID *')}
                  <input required className="form-control form-control-custom" placeholder="e.g. FAC2024001"
                    value={form.facultyId} onChange={set('facultyId')} />
                </div>
                <div className="col-md-6">
                  {label('Department *')}
                  <select required className="form-select form-control-custom" value={form.department} onChange={set('department')}>
                    <option value="">Select Department</option>
                      <option>Biomedical Engineering</option>
                      <option>Civil Engineering</option>
                      <option>Computer Science &amp; Design</option>
                      <option>Computer Science &amp; Engineering</option>
                      <option>Electrical &amp; Electronics Engineering</option>
                      <option>Electronics &amp; Communication Engineering</option>
                      <option>Electronics &amp; Instrumentation Engineering</option>
                      <option>Information Science &amp; Engineering</option>
                      <option>Mechanical Engineering</option>
                      <option>Mechatronics Engineering</option>
                      <option>Agricultural Engineering</option>
                      <option>Artificial Intelligence and Data Science</option>
                      <option>Artificial Intelligence and Machine Learning</option>
                      <option>Biotechnology</option>
                      <option>Computer Science &amp; Business Systems</option>
                      <option>Computer Technology</option>
                      <option>Food Technology</option>
                      <option>Fashion Technology</option>
                      <option>Information Technology</option>
                      <option>Textile Technology</option>
                  </select>
                </div>
                <div className="col-12">
                  {label('Specialization *')}
                  <input required className="form-control form-control-custom" placeholder="e.g. Machine Learning, Web Development"
                    value={form.specialization} onChange={set('specialization')} />
                </div>
              </>
            )}

            {/* ── HR Fields ── */}
            {form.role === 'hr' && (
              <>
                <div className="col-md-6">
                  {label('Company Name *')}
                  <input required className="form-control form-control-custom" placeholder="e.g. TechCorp Solutions"
                    value={form.companyName} onChange={set('companyName')} />
                </div>
                <div className="col-md-6">
                  {label('Position / Designation *')}
                  <input required className="form-control form-control-custom" placeholder="e.g. HR Manager"
                    value={form.position} onChange={set('position')} />
                </div>
              </>
            )}

            {/* ── Password Fields ── */}
            <div className="col-md-6">
              {label('Password *')}
              <input type="password" required className="form-control form-control-custom" placeholder="Min 6 characters"
                value={form.password} onChange={set('password')} />
            </div>
            <div className="col-md-6">
              {label('Confirm Password *')}
              <input type="password" required className="form-control form-control-custom" placeholder="Repeat password"
                value={form.confirmPassword} onChange={set('confirmPassword')} />
            </div>

          </div>

          <button type="submit" className="btn btn-primary-custom w-100 mt-4" disabled={loading}>
            {loading
              ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating Account...</>
              : <><i className="fas fa-user-plus me-2"></i>Create Account</>}
          </button>
        </form>

        <p className="text-center mt-3" style={{ fontSize: '0.85rem', color: '#6b7280' }}>
          Already have an account? <Link to="/login" style={{ color: '#1e3a5f', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}