import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = {
  admin: [
    { label: 'Dashboard', icon: 'fa-tachometer-alt', path: '/admin' },
    { label: 'Users', icon: 'fa-users', path: '/users' },
    { label: 'Courses', icon: 'fa-book', path: '/courses' },
    { label: 'Curriculum', icon: 'fa-file-alt', path: '/curriculum' },
    { label: 'Assignments', icon: 'fa-tasks', path: '/assignments' },
    { label: 'Projects', icon: 'fa-project-diagram', path: '/projects' },
    { label: 'Industry Feedback', icon: 'fa-industry', path: '/feedback' },
    { label: 'Student Progress', icon: 'fa-chart-line', path: '/progress' },
  ],
  faculty: [
    { label: 'Dashboard', icon: 'fa-tachometer-alt', path: '/faculty' },
    { label: 'My Courses', icon: 'fa-book', path: '/courses' },
    { label: 'Assignments', icon: 'fa-tasks', path: '/assignments' },
    { label: 'Projects', icon: 'fa-project-diagram', path: '/projects' },
    { label: 'Curriculum', icon: 'fa-file-alt', path: '/curriculum' },
    { label: 'Student Progress', icon: 'fa-chart-line', path: '/progress' },
  ],
  student: [
    { label: 'Dashboard', icon: 'fa-tachometer-alt', path: '/student' },
    { label: 'Courses', icon: 'fa-book', path: '/courses' },
    { label: 'Assignments', icon: 'fa-tasks', path: '/assignments' },
    { label: 'Projects', icon: 'fa-project-diagram', path: '/projects' },
    { label: 'My Progress', icon: 'fa-chart-line', path: '/progress' },
  ],
  hr: [
    { label: 'Dashboard', icon: 'fa-tachometer-alt', path: '/hr' },
    { label: 'Courses', icon: 'fa-book', path: '/courses' },
    { label: 'Curriculum', icon: 'fa-file-alt', path: '/curriculum' },
    { label: 'My Feedback', icon: 'fa-comments', path: '/feedback' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const items = navItems[user.role] || [];
  const initials = user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon"><i className="fas fa-graduation-cap"></i></div>
        <h5>Nexora</h5>
        <span>Where Learning Meets Industry</span>
      </div>

      <nav className="sidebar-nav">
        {items.map(item => (
          <button
            key={item.path}
            className={`nav-item-custom ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <i className={`fas ${item.icon}`}></i>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info-sidebar">
          <div className="user-avatar">{initials}</div>
          <div>
            <div className="user-name">{user.name}</div>
            <div className="user-role">{user.role === 'hr' ? 'Industry Reviewer' : user.role}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={() => { logout(); navigate('/login'); }}>
          <i className="fas fa-sign-out-alt me-1"></i> Logout
        </button>
      </div>
    </div>
  );
}
