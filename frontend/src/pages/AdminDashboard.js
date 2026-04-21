import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentCourses, setRecentCourses] = useState([]);
  const [recentFeedback, setRecentFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/api/progress/overview'),
      axios.get('/api/courses'),
      axios.get('/api/feedback'),
    ]).then(([statsRes, coursesRes, feedbackRes]) => {
      setStats(statsRes.data);
      setRecentCourses(coursesRes.data.slice(0, 5));
      setRecentFeedback(feedbackRes.data.slice(0, 4));
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Admin Dashboard"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  const statCards = [
    { label: 'Total Students', value: stats?.totalStudents || 0, icon: 'fa-user-graduate', color: 'blue' },
    { label: 'Faculty Members', value: stats?.totalFaculty || 0, icon: 'fa-chalkboard-teacher', color: 'purple' },
    { label: 'Active Courses', value: stats?.totalCourses || 0, icon: 'fa-book-open', color: 'green' },
    { label: 'Assignments', value: stats?.totalAssignments || 0, icon: 'fa-tasks', color: 'amber' },
    { label: 'Total Submissions', value: stats?.totalSubmissions || 0, icon: 'fa-upload', color: 'cyan' },
    { label: 'Pending Evaluations', value: stats?.pendingEvaluations || 0, icon: 'fa-clock', color: 'red' },
  ];

  return (
    <Layout title="Admin Dashboard" subtitle={`Welcome back, ${user?.name}`}>
      <div className="row g-3 mb-4">
        {statCards.map(card => (
          <div className="col-md-4 col-sm-6" key={card.label}>
            <div className={`stat-card ${card.color}`}>
              <div className={`stat-icon ${card.color}`}><i className={`fas ${card.icon}`}></i></div>
              <div>
                <div className="stat-value">{card.value}</div>
                <div className="stat-label">{card.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="card-custom">
            <div className="card-custom-header">
              <h5><i className="fas fa-book me-2 text-primary"></i>Recent Courses</h5>
              <button className="btn btn-sm btn-primary-custom" onClick={() => navigate('/courses')}>View All</button>
            </div>
            {recentCourses.length === 0 ? (
              <div className="empty-state"><i className="fas fa-book"></i><p>No courses yet</p></div>
            ) : (
              <table className="table table-custom mb-0">
                <thead><tr><th>Course</th><th>Faculty</th><th>Students</th></tr></thead>
                <tbody>
                  {recentCourses.map(c => (
                    <tr key={c._id} style={{cursor:'pointer'}} onClick={() => navigate(`/course-students/${c._id}`)}
                      onMouseEnter={e => e.currentTarget.style.background='#f0f4f8'}
                      onMouseLeave={e => e.currentTarget.style.background=''}>
                      <td>
                        <div className="fw-600" style={{fontSize:'0.875rem'}}>{c.courseName}</div>
                        <div style={{fontSize:'0.75rem',color:'#9ca3af'}}>{c.courseCode}</div>
                      </td>
                      <td>{c.facultyId?.name || <span className="text-muted">Unassigned</span>}</td>
                      <td>
                        <span className="badge-custom badge-student" style={{cursor:'pointer'}}>
                          {c.enrolledStudents?.length || 0} <i className="fas fa-chevron-right ms-1" style={{fontSize:'0.65rem'}}></i>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card-custom">
            <div className="card-custom-header">
              <h5><i className="fas fa-industry me-2 text-warning"></i>Industry Feedback</h5>
              <button className="btn btn-sm btn-primary-custom" onClick={() => navigate('/feedback')}>View All</button>
            </div>
            {recentFeedback.length === 0 ? (
              <div className="empty-state"><i className="fas fa-comments"></i><p>No feedback yet</p></div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {recentFeedback.map(fb => (
                  <div key={fb._id} style={{background:'#f8fafc',borderRadius:'8px',padding:'0.75rem'}}>
                    <div className="d-flex justify-content-between align-items-start mb-1">
                      <div style={{fontSize:'0.8rem',fontWeight:600,color:'#374151'}}>{fb.courseId?.courseName || 'N/A'}</div>
                      <span className={`badge-custom badge-${fb.status}`}>{fb.status}</span>
                    </div>
                    <div style={{fontSize:'0.78rem',color:'#6b7280'}}>{fb.suggestion?.slice(0,80)}...</div>
                    <div style={{fontSize:'0.72rem',color:'#9ca3af',marginTop:'0.25rem'}}><i className="fas fa-user me-1"></i>{fb.hrId?.name}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-12">
          <div className="card-custom">
            <div className="card-custom-header">
              <h5><i className="fas fa-bolt me-2 text-warning"></i>Quick Actions</h5>
            </div>
            <div className="row g-2">
              {[
                { label: 'Add Course', icon: 'fa-plus', path: '/courses', color: '#1e3a5f' },
                { label: 'Manage Users', icon: 'fa-users', path: '/users', color: '#7c3aed' },
                { label: 'Update Curriculum', icon: 'fa-file-alt', path: '/curriculum', color: '#059669' },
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