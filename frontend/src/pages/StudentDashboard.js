import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/api/courses'),
      axios.get('/api/assignments'),
      axios.get('/api/submissions'),
      axios.get('/api/projects'),
    ]).then(([c, a, s, p]) => {
      setCourses(c.data);
      setAssignments(a.data);
      setSubmissions(s.data);
      setProjects(p.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Student Dashboard"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  const enrolled = courses.filter(c => c.enrolledStudents?.includes(user?._id) || c.enrolledStudents?.some(s => s === user?._id || s._id === user?._id));
  const submittedIds = submissions.map(s => s.assignmentId?._id || s.assignmentId);
  const pending = assignments.filter(a => !submittedIds.includes(a._id));
  const evaluated = submissions.filter(s => s.status === 'evaluated');
  const avgMarks = evaluated.length > 0
    ? Math.round(evaluated.reduce((sum, s) => sum + (s.marks || 0), 0) / evaluated.length)
    : 0;

  return (
    <Layout title="Student Dashboard" subtitle={`Welcome back, ${user?.name}`}>
      <div className="row g-3 mb-4">
        {[
          { label: 'Enrolled Courses', value: enrolled.length, icon: 'fa-book-open', color: 'blue' },
          { label: 'Submissions Made', value: submissions.length, icon: 'fa-upload', color: 'green' },
          { label: 'Pending Assignments', value: pending.length, icon: 'fa-exclamation-circle', color: 'amber' },
          { label: 'Average Score', value: `${avgMarks}%`, icon: 'fa-star', color: 'purple' },
        ].map(s => (
          <div className="col-md-3 col-sm-6" key={s.label}>
            <div className={`stat-card ${s.color}`}>
              <div className={`stat-icon ${s.color}`}><i className={`fas ${s.icon}`}></i></div>
              <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card-custom">
            <div className="card-custom-header">
              <h5><i className="fas fa-exclamation-circle me-2 text-warning"></i>Pending Assignments</h5>
              <button className="btn btn-sm btn-primary-custom" onClick={() => navigate('/assignments')}>View All</button>
            </div>
            {pending.length === 0 ? (
              <div className="empty-state"><i className="fas fa-check-circle text-success"></i><p>All assignments submitted!</p></div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {pending.slice(0, 5).map(a => {
                  const daysLeft = Math.ceil((new Date(a.deadline) - new Date()) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={a._id} style={{background:'#fffbeb',borderRadius:'8px',padding:'0.75rem',border:'1px solid #fde68a'}}>
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="fw-600" style={{fontSize:'0.875rem'}}>{a.title}</div>
                        <span style={{fontSize:'0.72rem',fontWeight:600,color: daysLeft < 3 ? '#ef4444' : '#d97706'}}>
                          {daysLeft < 0 ? 'Overdue' : `${daysLeft}d left`}
                        </span>
                      </div>
                      <div style={{fontSize:'0.75rem',color:'#6b7280'}}>{a.courseId?.courseName}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card-custom">
            <div className="card-custom-header">
              <h5><i className="fas fa-award me-2 text-success"></i>Recent Grades</h5>
              <button className="btn btn-sm btn-primary-custom" onClick={() => navigate('/progress')}>My Progress</button>
            </div>
            {evaluated.length === 0 ? (
              <div className="empty-state"><i className="fas fa-graduation-cap"></i><p>No grades yet</p></div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {evaluated.slice(0, 5).map(s => (
                  <div key={s._id} style={{background:'#f0fdf4',borderRadius:'8px',padding:'0.75rem',border:'1px solid #bbf7d0'}}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="fw-600" style={{fontSize:'0.875rem'}}>{s.assignmentId?.title || 'Assignment'}</div>
                      <div style={{fontWeight:800,fontSize:'1rem',color: s.marks >= 70 ? '#059669' : s.marks >= 50 ? '#d97706' : '#ef4444'}}>
                        {s.marks}/{s.assignmentId?.maxMarks || 100}
                      </div>
                    </div>
                    {s.feedback && <div style={{fontSize:'0.75rem',color:'#6b7280',marginTop:'0.25rem'}}>{s.feedback}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-12">
          <div className="card-custom">
            <div className="card-custom-header"><h5><i className="fas fa-bolt me-2 text-warning"></i>Quick Actions</h5></div>
            <div className="row g-2">
              {[
                { label: 'Browse Courses', icon: 'fa-book', path: '/courses', color: '#1e3a5f' },
                { label: 'Submit Assignment', icon: 'fa-upload', path: '/assignments', color: '#059669' },
                { label: 'Submit Project', icon: 'fa-code-branch', path: '/projects', color: '#7c3aed' },
                { label: 'View Progress', icon: 'fa-chart-line', path: '/progress', color: '#d97706' },
              ].map(a => (
                <div className="col-md-3 col-sm-6" key={a.label}>
                  <button
                    className="btn w-100 py-3 d-flex flex-column align-items-center gap-2"
                    style={{background:`${a.color}12`,border:`1px solid ${a.color}30`,borderRadius:'10px',color:a.color,fontWeight:600,fontSize:'0.85rem'}}
                    onClick={() => navigate(a.path)}
                  >
                    <i className={`fas ${a.icon} fa-lg`}></i>
                    {a.label}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}