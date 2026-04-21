import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function HRDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/api/feedback'),
      axios.get('/api/courses'),
    ]).then(([f, c]) => {
      setFeedback(f.data);
      setCourses(c.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="HR Dashboard"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  const implemented = feedback.filter(f => f.status === 'implemented').length;
  const reviewed = feedback.filter(f => f.status === 'reviewed').length;

  return (
    <Layout title="Industry Reviewer Dashboard" subtitle={`Welcome, ${user?.name} | ${user?.department || 'Industry Professional'}`}>
      <div className="row g-3 mb-4">
        {[
          { label: 'Feedback Submitted', value: feedback.length, icon: 'fa-comments', color: 'blue' },
          { label: 'Under Review', value: reviewed, icon: 'fa-search', color: 'amber' },
          { label: 'Implemented', value: implemented, icon: 'fa-check-circle', color: 'green' },
          { label: 'Courses Available', value: courses.length, icon: 'fa-book', color: 'purple' },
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
        <div className="col-lg-7">
          <div className="card-custom">
            <div className="card-custom-header">
              <h5><i className="fas fa-comments me-2 text-primary"></i>My Feedback</h5>
              <button className="btn btn-sm btn-accent-custom" onClick={() => navigate('/feedback')}>
                <i className="fas fa-plus me-1"></i>Add Feedback
              </button>
            </div>
            {feedback.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-comments"></i>
                <p>No feedback submitted yet. Share your industry insights!</p>
                <button className="btn btn-primary-custom mt-2" onClick={() => navigate('/feedback')}>Submit Feedback</button>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {feedback.slice(0, 5).map(fb => (
                  <div key={fb._id} style={{border:'1px solid #e5e7eb',borderRadius:'10px',padding:'1rem'}}>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div className="fw-600">{fb.courseId?.courseName}</div>
                      <span className={`badge-custom badge-${fb.status}`}>{fb.status}</span>
                    </div>
                    <p style={{fontSize:'0.85rem',color:'#374151',marginBottom:'0.5rem'}}>{fb.suggestion}</p>
                    {fb.requiredSkills?.length > 0 && (
                      <div className="d-flex flex-wrap gap-1">
                        {fb.requiredSkills.map((s, i) => (
                          <span key={i} style={{background:'#e0e7ff',color:'#3730a3',borderRadius:'4px',padding:'0.15rem 0.5rem',fontSize:'0.72rem',fontWeight:600}}>{s}</span>
                        ))}
                      </div>
                    )}
                    {fb.adminResponse && (
                      <div style={{background:'#f0fdf4',borderRadius:'6px',padding:'0.5rem',marginTop:'0.5rem',fontSize:'0.78rem',color:'#065f46'}}>
                        <strong>Admin Response:</strong> {fb.adminResponse}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card-custom">
            <div className="card-custom-header">
              <h5><i className="fas fa-info-circle me-2 text-info"></i>How to Help</h5>
            </div>
            <div className="d-flex flex-column gap-3">
              {[
                { icon: 'fa-eye', title: 'Review Curriculum', desc: 'Browse current course syllabuses and identify gaps', color: '#1d4ed8' },
                { icon: 'fa-comments', title: 'Submit Feedback', desc: 'Suggest relevant skills and industry trends', color: '#059669' },
                { icon: 'fa-tools', title: 'Recommend Skills', desc: 'List must-have technologies for each course', color: '#d97706' },
                { icon: 'fa-handshake', title: 'Track Impact', desc: 'See how your feedback improves the curriculum', color: '#7c3aed' },
              ].map(item => (
                <div key={item.title} className="d-flex gap-3 align-items-start">
                  <div style={{width:36,height:36,background:`${item.color}15`,borderRadius:'8px',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                    <i className={`fas ${item.icon}`} style={{color:item.color,fontSize:'0.9rem'}}></i>
                  </div>
                  <div>
                    <div style={{fontWeight:600,fontSize:'0.875rem',color:'#1f2937'}}>{item.title}</div>
                    <div style={{fontSize:'0.78rem',color:'#6b7280'}}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-custom mt-3">
            <div className="card-custom-header"><h5><i className="fas fa-rocket me-2 text-warning"></i>Quick Actions</h5></div>
            <div className="d-flex flex-column gap-2">
              <button className="btn btn-primary-custom w-100" onClick={() => navigate('/feedback')}>
                <i className="fas fa-plus me-2"></i>Submit New Feedback
              </button>
              <button className="btn" style={{border:'1.5px solid #1e3a5f',color:'#1e3a5f',borderRadius:'8px',fontWeight:600,fontSize:'0.875rem'}} onClick={() => navigate('/curriculum')}>
                <i className="fas fa-file-alt me-2"></i>View Curriculum
              </button>
              <button className="btn" style={{border:'1.5px solid #1e3a5f',color:'#1e3a5f',borderRadius:'8px',fontWeight:600,fontSize:'0.875rem'}} onClick={() => navigate('/courses')}>
                <i className="fas fa-book me-2"></i>Browse Courses
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
