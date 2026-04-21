import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useParams, useNavigate } from 'react-router-dom';

export default function CourseStudents() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/courses/${courseId}`)
      .then(res => setCourse(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [courseId]);

  if (loading) return (
    <Layout title="Course Students">
      <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
    </Layout>
  );

  if (!course) return (
    <Layout title="Course Students">
      <div className="empty-state"><i className="fas fa-exclamation-circle"></i><p>Course not found</p></div>
    </Layout>
  );

  const students = course.enrolledStudents || [];

  return (
    <Layout title={`${course.courseName} — Enrolled Students`} subtitle={`${course.courseCode} • ${students.length} student(s) enrolled`}>
      <div className="mb-3">
        <button className="btn btn-sm" style={{background:'#f3f4f6',border:'none',borderRadius:'8px',fontWeight:600,color:'#374151'}}
          onClick={() => navigate(-1)}>
          <i className="fas fa-arrow-left me-2"></i>Back to Dashboard
        </button>
      </div>

      <div className="card-custom">
        <div className="card-custom-header">
          <h5><i className="fas fa-users me-2 text-primary"></i>Students ({students.length})</h5>
        </div>

        {students.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-user-graduate"></i>
            <p>No students enrolled in this course yet</p>
          </div>
        ) : (
          <div className="row g-3 mt-1">
            {students.map((s, i) => (
              <div className="col-md-4 col-sm-6" key={s._id || i}>
                <div style={{background:'#f8fafc',borderRadius:'12px',padding:'1rem',display:'flex',alignItems:'center',gap:'0.75rem',border:'1px solid #e5e7eb'}}>
                  <div style={{width:44,height:44,borderRadius:'50%',background:'linear-gradient(135deg,#1e3a5f,#2d5a8e)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:800,fontSize:'1rem',flexShrink:0}}>
                    {(s.name || 'S').split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)}
                  </div>
                  <div>
                    <div style={{fontWeight:700,fontSize:'0.9rem',color:'#1e3a5f'}}>{s.name}</div>
                    <div style={{fontSize:'0.75rem',color:'#9ca3af'}}>{s.email}</div>
                    {s.registerNumber && (
                      <div style={{fontSize:'0.72rem',color:'#6b7280',marginTop:'0.15rem'}}>
                        <i className="fas fa-id-card me-1"></i>{s.registerNumber}
                      </div>
                    )}
                    {s.department && (
                      <div style={{fontSize:'0.72rem',color:'#6b7280'}}>
                        <i className="fas fa-building me-1"></i>{s.department}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}