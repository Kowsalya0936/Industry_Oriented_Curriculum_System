import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function StudentProgress() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progLoading, setProgLoading] = useState(false);

  const isStudent = user?.role === 'student';
  const isFacultyOrAdmin = ['faculty', 'admin'].includes(user?.role);

  useEffect(() => {
    if (isStudent) {
      loadProgress(user._id);
    } else {
      axios.get('/api/users/students')
        .then(res => { setStudents(res.data); })
        .catch(err => { console.error(err); })
        .finally(() => setLoading(false));
    }
  }, []);

  const loadProgress = async (studentId) => {
    setProgLoading(true);
    try {
      const res = await axios.get(`/api/progress/student/${studentId}`);
      setProgress(res.data);
    } catch (err) { console.error(err); }
    finally { setProgLoading(false); setLoading(false); }
  };

  const selectStudent = (student) => {
    setSelectedStudent(student);
    loadProgress(student._id);
  };

  const getGradeColor = (marks, max = 100) => {
    const pct = (marks / max) * 100;
    if (pct >= 85) return '#059669';
    if (pct >= 70) return '#1d4ed8';
    if (pct >= 50) return '#d97706';
    return '#ef4444';
  };

  const getGrade = (marks, max = 100) => {
    const pct = (marks / max) * 100;
    if (pct >= 85) return 'A';
    if (pct >= 70) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 35) return 'D';
    return 'F';
  };

  if (loading) return <Layout title="Student Progress"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  return (
    <Layout title="Student Progress" subtitle={isStudent ? "Track your academic progress" : "Monitor student performance"}>
      <div className="row g-3">
        {isFacultyOrAdmin && (
          <div className="col-md-4 col-lg-3">
            <div className="card-custom">
              <div className="card-custom-header"><h5><i className="fas fa-users me-2 text-primary"></i>Students ({students.length})</h5></div>
              {students.length === 0 ? (
                <div className="empty-state"><i className="fas fa-user-graduate"></i><p>No students found</p></div>
              ) : (
                <div className="d-flex flex-column gap-1" style={{maxHeight:500,overflowY:'auto'}}>
                  {students.map(s => (
                    <button key={s._id}
                      className={`btn text-start py-2 px-2 ${selectedStudent?._id === s._id ? 'btn-primary-custom' : ''}`}
                      style={selectedStudent?._id !== s._id ? {background:'#f8fafc',border:'none',borderRadius:'8px',color:'#374151'} : {borderRadius:'8px'}}
                      onClick={() => selectStudent(s)}
                    >
                      <div style={{fontWeight:600,fontSize:'0.85rem'}}>{s.name}</div>
                      <div style={{fontSize:'0.72rem',opacity:0.7}}>{s.email}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className={isFacultyOrAdmin ? 'col-md-8 col-lg-9' : 'col-12'}>
          {!progress && isFacultyOrAdmin && !selectedStudent ? (
            <div className="card-custom">
              <div className="empty-state">
                <i className="fas fa-mouse-pointer fa-2x mb-3 text-primary" style={{fontSize:'2.5rem'}}></i>
                <p>Select a student from the list to view their progress</p>
              </div>
            </div>
          ) : progLoading ? (
            <div className="card-custom text-center py-5"><div className="spinner-border text-primary"></div></div>
          ) : progress ? (
            <>
              {(selectedStudent || isStudent) && (
                <div className="card-custom mb-3">
                  <div className="d-flex align-items-center gap-3">
                    <div style={{width:52,height:52,background:'linear-gradient(135deg,#1e3a5f,#2d5a8e)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:800,fontSize:'1.1rem'}}>
                      {(selectedStudent?.name || user?.name)?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2)}
                    </div>
                    <div>
                      <h5 style={{marginBottom:'0.1rem'}}>{selectedStudent?.name || user?.name}</h5>
                      <div style={{fontSize:'0.8rem',color:'#6b7280'}}>{selectedStudent?.email || user?.email} • {selectedStudent?.department || user?.department}</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="row g-3 mb-3">
                {[
                  { label: 'Total Submissions', value: progress.stats.totalSubmissions, icon: 'fa-upload', color: 'blue' },
                  { label: 'Avg Assignment Score', value: `${progress.stats.avgMarks}%`, icon: 'fa-star', color: 'green' },
                  { label: 'Projects Submitted', value: progress.stats.totalProjects, icon: 'fa-project-diagram', color: 'purple' },
                  { label: 'Avg Project Score', value: `${progress.stats.avgProjectMarks}%`, icon: 'fa-award', color: 'amber' },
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
                    <div className="card-custom-header"><h5><i className="fas fa-tasks me-2 text-primary"></i>Assignment Submissions</h5></div>
                    {progress.submissions.length === 0 ? (
                      <div className="empty-state"><i className="fas fa-upload"></i><p>No submissions yet</p></div>
                    ) : (
                      <div className="d-flex flex-column gap-2" style={{maxHeight:350,overflowY:'auto'}}>
                        {progress.submissions.map(s => (
                          <div key={s._id} style={{border:'1px solid #f3f4f6',borderRadius:'8px',padding:'0.75rem'}}>
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <div style={{fontWeight:600,fontSize:'0.875rem'}}>{s.assignmentId?.title || 'Assignment'}</div>
                                <div style={{fontSize:'0.75rem',color:'#9ca3af'}}>{s.assignmentId?.courseId?.courseName}</div>
                                <div style={{fontSize:'0.72rem',color:'#9ca3af',marginTop:'0.2rem'}}>{new Date(s.submittedAt).toLocaleDateString()}</div>
                              </div>
                              <div className="text-end">
                                {s.status === 'evaluated' ? (
                                  <>
                                    <div style={{fontWeight:800,fontSize:'1.1rem',color: getGradeColor(s.marks, s.assignmentId?.maxMarks || 100)}}>
                                      {s.marks}/{s.assignmentId?.maxMarks || 100}
                                    </div>
                                    <div style={{fontWeight:700,fontSize:'0.85rem',color: getGradeColor(s.marks, s.assignmentId?.maxMarks || 100)}}>
                                      Grade {getGrade(s.marks, s.assignmentId?.maxMarks || 100)}
                                    </div>
                                  </>
                                ) : (
                                  <span className={`badge-custom badge-${s.status}`}>{s.status}</span>
                                )}
                              </div>
                            </div>
                            {s.feedback && (
                              <div style={{background:'#f8fafc',borderRadius:'6px',padding:'0.5rem',marginTop:'0.5rem',fontSize:'0.78rem',color:'#6b7280'}}>
                                <i className="fas fa-comment me-1 text-primary"></i>{s.feedback}
                              </div>
                            )}
                            {s.status === 'evaluated' && (
                              <div style={{marginTop:'0.5rem'}}>
                                <div className="progress-custom">
                                  <div className="progress-fill" style={{
                                    width:`${Math.min(100, (s.marks/(s.assignmentId?.maxMarks||100))*100)}%`,
                                    background: getGradeColor(s.marks, s.assignmentId?.maxMarks || 100)
                                  }}></div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="card-custom">
                    <div className="card-custom-header"><h5><i className="fas fa-project-diagram me-2 text-purple"></i>Projects</h5></div>
                    {progress.projects.length === 0 ? (
                      <div className="empty-state"><i className="fas fa-code-branch"></i><p>No projects submitted</p></div>
                    ) : (
                      <div className="d-flex flex-column gap-2" style={{maxHeight:350,overflowY:'auto'}}>
                        {progress.projects.map(p => (
                          <div key={p._id} style={{border:'1px solid #f3f4f6',borderRadius:'8px',padding:'0.75rem'}}>
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <div style={{fontWeight:600,fontSize:'0.875rem'}}>{p.projectTitle}</div>
                                <div style={{fontSize:'0.75rem',color:'#9ca3af'}}>{p.courseId?.courseName}</div>
                                <div style={{fontSize:'0.72rem',color:'#9ca3af',marginTop:'0.2rem'}}>{new Date(p.submittedAt).toLocaleDateString()}</div>
                              </div>
                              <div className="text-end">
                                {p.evaluation?.marks != null ? (
                                  <>
                                    <div style={{fontWeight:800,fontSize:'1.1rem',color: getGradeColor(p.evaluation.marks)}}>{p.evaluation.marks}/100</div>
                                    <div style={{fontWeight:700,fontSize:'0.85rem',color: getGradeColor(p.evaluation.marks)}}>Grade {getGrade(p.evaluation.marks)}</div>
                                  </>
                                ) : (
                                  <span className={`badge-custom badge-${p.status}`}>{p.status?.replace('_',' ')}</span>
                                )}
                              </div>
                            </div>
                            {p.evaluation?.feedback && (
                              <div style={{background:'#f8fafc',borderRadius:'6px',padding:'0.5rem',marginTop:'0.5rem',fontSize:'0.78rem',color:'#6b7280'}}>
                                <i className="fas fa-comment me-1 text-primary"></i>{p.evaluation.feedback}
                              </div>
                            )}
                            {p.evaluation?.marks != null && (
                              <div style={{marginTop:'0.5rem'}}>
                                <div className="progress-custom">
                                  <div className="progress-fill" style={{width:`${p.evaluation.marks}%`, background: getGradeColor(p.evaluation.marks)}}></div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </Layout>
  );
}