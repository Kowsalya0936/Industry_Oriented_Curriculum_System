import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/api/courses'),
      axios.get('/api/assignments'),
      axios.get('/api/submissions'),
    ]).then(([c, a, s]) => {
      setCourses(c.data);
      setAssignments(a.data);
      setSubmissions(s.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Faculty Dashboard"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  const pendingEvals = submissions.filter(s => s.status === 'submitted').length;

  return (
    <Layout title="Faculty Dashboard" subtitle={`Welcome, ${user?.name}`}>
      <div className="row g-3 mb-4">
        {[
          { label: 'My Courses', value: courses.length, icon: 'fa-book-open', color: 'blue' },
          { label: 'Assignments Created', value: assignments.length, icon: 'fa-tasks', color: 'green' },
          { label: 'Total Submissions', value: submissions.length, icon: 'fa-upload', color: 'amber' },
          { label: 'Pending Evaluations', value: pendingEvals, icon: 'fa-hourglass-half', color: 'red' },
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
              <h5><i className="fas fa-book me-2 text-primary"></i>My Courses</h5>
              <button className="btn btn-sm btn-primary-custom" onClick={() => navigate('/courses')}>Manage</button>
            </div>
            {courses.length === 0 ? (
              <div className="empty-state"><i className="fas fa-book"></i><p>No courses assigned yet</p></div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {courses.slice(0, 5).map(c => (
                  <div key={c._id}
                    onClick={() => navigate(`/course-students/${c._id}`)}
                    style={{background:'#f8fafc',borderRadius:'8px',padding:'0.75rem',display:'flex',justifyContent:'space-between',alignItems:'center',cursor:'pointer',marginBottom:'0.25rem',transition:'background 0.2s'}}
                    onMouseEnter={e => e.currentTarget.style.background='#e0e7ff'}
                    onMouseLeave={e => e.currentTarget.style.background='#f8fafc'}
                  >
                    <div>
                      <div className="fw-600" style={{fontSize:'0.875rem'}}>{c.courseName}</div>
                      <div style={{fontSize:'0.75rem',color:'#9ca3af'}}>{c.courseCode} • {c.enrolledStudents?.length || 0} students</div>
                    </div>
                    <i className="fas fa-chevron-right text-muted"></i>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card-custom">
            <div className="card-custom-header">
              <h5><i className="fas fa-clock me-2 text-warning"></i>Pending Evaluations</h5>
              <button className="btn btn-sm btn-primary-custom" onClick={() => navigate('/assignments')}>Go to Submissions</button>
            </div>
            {pendingEvals === 0 ? (
              <div className="empty-state"><i className="fas fa-check-circle text-success"></i><p>All submissions evaluated!</p></div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {submissions.filter(s => s.status === 'submitted').slice(0, 5).map(s => (
                  <div key={s._id} style={{background:'#fffbeb',borderRadius:'8px',padding:'0.75rem',border:'1px solid #fde68a'}}>
                    <div className="fw-600" style={{fontSize:'0.875rem'}}>{s.assignmentId?.title || 'Assignment'}</div>
                    <div style={{fontSize:'0.75rem',color:'#6b7280'}}>
                      <i className="fas fa-user me-1"></i>{s.studentId?.name} •&nbsp;
                      {new Date(s.submittedAt).toLocaleDateString()}
                    </div>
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
                { label: 'Create Assignment', icon: 'fa-plus-circle', path: '/assignments', color: '#1e3a5f' },
                { label: 'View Projects', icon: 'fa-project-diagram', path: '/projects', color: '#7c3aed' },
                { label: 'Track Progress', icon: 'fa-chart-bar', path: '/progress', color: '#059669' },
                { label: 'Upload Materials', icon: 'fa-upload', path: '/courses', color: '#d97706' },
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