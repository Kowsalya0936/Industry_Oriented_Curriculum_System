import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      const paths = { admin: '/admin', faculty: '/faculty', student: '/student', hr: '/hr', mentor: '/mentor' };
      navigate(paths[user.role] || '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon"><i className="fas fa-graduation-cap"></i></div>
          <h2>Welcome to Nexora</h2>
          <p>Where Learning Meets Industry</p>
        </div>

        {error && (
          <div className="alert alert-danger alert-custom mb-3">
            <i className="fas fa-exclamation-circle me-2"></i>{error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-600" style={{ fontSize: '0.85rem', color: '#374151' }}>
              Email Address
            </label>
            <input
              type="email" required
              className="form-control form-control-custom"
              placeholder="your@email.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="mb-4">
            <label className="form-label fw-600" style={{ fontSize: '0.85rem', color: '#374151' }}>
              Password
            </label>
            <input
              type="password" required
              className="form-control form-control-custom"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary-custom w-100" disabled={loading}>
            {loading
              ? <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</>
              : <><i className="fas fa-sign-in-alt me-2"></i>Sign In</>
            }
          </button>
        </form>

        <p className="text-center mt-4" style={{ fontSize: '0.85rem', color: '#6b7280' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#1e3a5f', fontWeight: 600 }}>Register here</Link>
        </p>

        <p className="text-center mt-2" style={{ fontSize: '0.85rem', color: '#6b7280' }}>
          <Link to="/" style={{ color: '#9ca3af', fontWeight: 500 }}>
            <i className="fas fa-arrow-left me-1"></i>Back to Home
          </Link>
        </p>
      </div>
    </div>
  );
}