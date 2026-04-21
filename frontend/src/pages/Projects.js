import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showEvalModal, setShowEvalModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [form, setForm] = useState({ projectTitle: '', description: '', courseId: '', githubUrl: '', file: null });
  const [evalForm, setEvalForm] = useState({ marks: '', feedback: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const isFaculty = ['faculty', 'admin'].includes(user?.role);
  const isStudent = user?.role === 'student';

  useEffect(() => {
    Promise.all([axios.get('/api/projects'), axios.get('/api/courses')])
      .then(([p, c]) => { setProjects(p.data); setCourses(c.data); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const fd = new FormData();
      ['projectTitle','description','courseId','githubUrl'].forEach(k => fd.append(k, form[k]));
      if (form.file) fd.append('file', form.file);
      const res = await axios.post('/api/projects', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProjects(ps => [res.data, ...ps]);
      setShowModal(false);
      setSuccess('Project submitted!'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Submission failed'); }
  };

  const handleEvaluate = async (e) => {
    e.preventDefault(); setError('');
    try {
      const res = await axios.put(`/api/projects/${selectedProject._id}/evaluate`, evalForm);
      setProjects(ps => ps.map(p => p._id === selectedProject._id ? res.data : p));
      setShowEvalModal(false);
      setSuccess('Evaluation saved!'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError('Evaluation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete project?')) return;
    await axios.delete(`/api/projects/${id}`);
    setProjects(ps => ps.filter(p => p._id !== id));
  };

  const statusColor = { submitted: '#dbeafe', under_review: '#fef3c7', evaluated: '#d1fae5' };
  const statusText = { submitted: '#1d4ed8', under_review: '#92400e', evaluated: '#065f46' };

  if (loading) return <Layout title="Projects"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  return (
    <Layout title="Project Submissions" subtitle={isStudent ? "Submit and track your projects" : "Manage and evaluate student projects"}>
      {success && <div className="alert alert-success alert-custom mb-3">{success}</div>}
      {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}

      {isStudent && (
        <div className="d-flex justify-content-end mb-3">
          <button className="btn btn-accent-custom" onClick={() => { setForm({projectTitle:'',description:'',courseId:'',githubUrl:'',file:null}); setShowModal(true); setError(''); }}>
            <i className="fas fa-plus me-2"></i>Submit New Project
          </button>
        </div>
      )}

      <div className="row g-3">
        {projects.length === 0 ? (
          <div className="col-12"><div className="card-custom"><div className="empty-state"><i className="fas fa-project-diagram"></i><p>No projects submitted yet</p></div></div></div>
        ) : (
          projects.map(p => (
            <div className="col-md-6 col-lg-4" key={p._id}>
              <div className="card-custom h-100">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div style={{fontWeight:700,fontSize:'0.95rem',color:'#1e3a5f'}}>{p.projectTitle}</div>
                  <span style={{background: statusColor[p.status], color: statusText[p.status], borderRadius:'6px', padding:'0.2rem 0.5rem', fontSize:'0.7rem', fontWeight:700, textTransform:'capitalize', whiteSpace:'nowrap', marginLeft:'0.5rem'}}>
                    {p.status?.replace('_',' ')}
                  </span>
                </div>

                {isFaculty && (
                  <div style={{fontSize:'0.78rem',color:'#6b7280',marginBottom:'0.5rem'}}>
                    <i className="fas fa-user me-1"></i>{p.studentId?.name} ({p.studentId?.email})
                  </div>
                )}

                <div style={{fontSize:'0.75rem',color:'#9ca3af',marginBottom:'0.5rem'}}>{p.courseId?.courseName}</div>
                <p style={{fontSize:'0.82rem',color:'#6b7280',marginBottom:'0.75rem'}}>{p.description?.slice(0,120)}...</p>

                <div className="d-flex gap-2 mb-3">
                  {p.fileUrl && <a href={p.fileUrl} target="_blank" rel="noreferrer" className="btn btn-sm" style={{background:'#eff6ff',color:'#1d4ed8',border:'none',borderRadius:'6px',fontSize:'0.75rem',fontWeight:600}}><i className="fas fa-file me-1"></i>File</a>}
                  {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer" className="btn btn-sm" style={{background:'#f3f4f6',color:'#374151',border:'none',borderRadius:'6px',fontSize:'0.75rem',fontWeight:600}}><i className="fab fa-github me-1"></i>GitHub</a>}
                </div>

                {p.evaluation?.marks != null && (
                  <div style={{background:'#f0fdf4',borderRadius:'8px',padding:'0.65rem',marginBottom:'0.75rem'}}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div style={{fontWeight:600,fontSize:'0.82rem',color:'#065f46'}}>Evaluation</div>
                      <div style={{fontWeight:800,fontSize:'1rem',color:'#059669'}}>{p.evaluation.marks}/100</div>
                    </div>
                    {p.evaluation.feedback && <div style={{fontSize:'0.78rem',color:'#374151',marginTop:'0.3rem'}}>{p.evaluation.feedback}</div>}
                  </div>
                )}

                <div className="d-flex gap-2">
                  {isFaculty && p.status !== 'evaluated' && (
                    <button className="btn btn-sm btn-primary-custom flex-grow-1" onClick={() => { setSelectedProject(p); setEvalForm({marks:'',feedback:''}); setShowEvalModal(true); setError(''); }}>
                      <i className="fas fa-star me-1"></i>Evaluate
                    </button>
                  )}
                  {(isStudent || user?.role === 'admin') && (
                    <button className="btn btn-sm" style={{background:'#fee2e2',color:'#991b1b',border:'none',borderRadius:'8px'}} onClick={() => handleDelete(p._id)}>
                      <i className="fas fa-trash"></i>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Submit Modal */}
      {showModal && (
        <div className="modal show d-block" style={{background:'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Submit New Project</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Project Title *</label>
                      <input required className="form-control form-control-custom" value={form.projectTitle} onChange={e => setForm({...form, projectTitle: e.target.value})} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Course</label>
                      <select className="form-select form-control-custom" value={form.courseId} onChange={e => setForm({...form, courseId: e.target.value})}>
                        <option value="">Select Course</option>
                        {courses.map(c => <option key={c._id} value={c._id}>{c.courseName}</option>)}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>GitHub URL</label>
                      <input type="url" className="form-control form-control-custom" value={form.githubUrl} onChange={e => setForm({...form, githubUrl: e.target.value})} placeholder="https://github.com/..." />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Description *</label>
                      <textarea required rows={4} className="form-control form-control-custom" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Describe your project..." />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Project File (Optional)</label>
                      <input type="file" className="form-control form-control-custom" onChange={e => setForm({...form, file: e.target.files[0]})} />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn" style={{borderRadius:'8px'}} onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom"><i className="fas fa-upload me-2"></i>Submit Project</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Evaluate Modal */}
      {showEvalModal && (
        <div className="modal show d-block" style={{background:'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Evaluate Project</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowEvalModal(false)}></button>
              </div>
              <form onSubmit={handleEvaluate}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}
                  <div style={{background:'#f8fafc',borderRadius:'8px',padding:'0.75rem',marginBottom:'1rem'}}>
                    <div style={{fontWeight:700,marginBottom:'0.3rem'}}>{selectedProject?.projectTitle}</div>
                    <div style={{fontSize:'0.82rem',color:'#6b7280'}}>{selectedProject?.description?.slice(0,150)}...</div>
                    <div className="d-flex gap-2 mt-2">
                      {selectedProject?.fileUrl && <a href={selectedProject.fileUrl} target="_blank" rel="noreferrer" style={{fontSize:'0.78rem',color:'#1d4ed8'}}>View File</a>}
                      {selectedProject?.githubUrl && <a href={selectedProject.githubUrl} target="_blank" rel="noreferrer" style={{fontSize:'0.78rem',color:'#374151'}}>GitHub</a>}
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Marks (out of 100) *</label>
                    <input required type="number" min={0} max={100} className="form-control form-control-custom" value={evalForm.marks}
                      onChange={e => setEvalForm({...evalForm, marks: e.target.value})} />
                  </div>
                  <div>
                    <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Feedback</label>
                    <textarea rows={3} className="form-control form-control-custom" value={evalForm.feedback}
                      onChange={e => setEvalForm({...evalForm, feedback: e.target.value})} placeholder="Provide feedback..." />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn" style={{borderRadius:'8px'}} onClick={() => setShowEvalModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom"><i className="fas fa-check me-2"></i>Save Evaluation</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}