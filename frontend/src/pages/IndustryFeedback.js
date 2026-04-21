import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function IndustryFeedback() {
  const { user } = useAuth();
  const [feedback, setFeedback] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [selectedFb, setSelectedFb] = useState(null);
  const [form, setForm] = useState({ courseId: '', suggestion: '', requiredSkills: '', industryTrends: '', rating: 5 });
  const [responseForm, setResponseForm] = useState({ status: 'reviewed', adminResponse: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const isHR = user?.role === 'hr';
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    Promise.all([axios.get('/api/feedback'), axios.get('/api/courses')])
      .then(([f, c]) => { setFeedback(f.data); setCourses(c.data); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const data = {
        ...form,
        requiredSkills: form.requiredSkills ? form.requiredSkills.split(',').map(s => s.trim()).filter(Boolean) : []
      };
      const res = await axios.post('/api/feedback', data);
      setFeedback(fb => [res.data, ...fb]);
      setShowModal(false);
      setSuccess('Feedback submitted!'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Failed to submit'); }
  };

  const handleRespond = async (e) => {
    e.preventDefault(); setError('');
    try {
      const res = await axios.put(`/api/feedback/${selectedFb._id}`, responseForm);
      setFeedback(fb => fb.map(f => f._id === selectedFb._id ? res.data : f));
      setShowResponseModal(false);
      setSuccess('Response saved!'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError('Failed to respond'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this feedback?')) return;
    await axios.delete(`/api/feedback/${id}`);
    setFeedback(fb => fb.filter(f => f._id !== id));
  };

  const statusColor = { pending: '#fef3c7', reviewed: '#e0e7ff', implemented: '#d1fae5' };
  const statusText = { pending: '#92400e', reviewed: '#3730a3', implemented: '#065f46' };

  const ratingStars = (r) => Array.from({length:5}, (_,i) => (
    <i key={i} className={`fas fa-star`} style={{color: i < r ? '#f59e0b' : '#e5e7eb', fontSize:'0.75rem'}}></i>
  ));

  if (loading) return <Layout title="Industry Feedback"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  const pending = feedback.filter(f => f.status === 'pending').length;
  const implemented = feedback.filter(f => f.status === 'implemented').length;

  return (
    <Layout title="Industry Feedback" subtitle="Bridge the gap between academia and industry">
      {success && <div className="alert alert-success alert-custom mb-3">{success}</div>}
      {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}

      <div className="row g-3 mb-4">
        {[
          { label: 'Total Feedback', value: feedback.length, icon: 'fa-comments', color: 'blue' },
          { label: 'Pending Review', value: pending, icon: 'fa-clock', color: 'amber' },
          { label: 'Implemented', value: implemented, icon: 'fa-check-circle', color: 'green' },
          { label: 'Courses Reviewed', value: new Set(feedback.map(f => f.courseId?._id)).size, icon: 'fa-book', color: 'purple' },
        ].map(s => (
          <div className="col-md-3 col-sm-6" key={s.label}>
            <div className={`stat-card ${s.color}`}>
              <div className={`stat-icon ${s.color}`}><i className={`fas ${s.icon}`}></i></div>
              <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-end mb-3">
        {isHR && (
          <button className="btn btn-accent-custom" onClick={() => { setForm({courseId:'',suggestion:'',requiredSkills:'',industryTrends:'',rating:5}); setShowModal(true); setError(''); }}>
            <i className="fas fa-plus me-2"></i>Submit Feedback
          </button>
        )}
      </div>

      <div className="row g-3">
        {feedback.length === 0 ? (
          <div className="col-12">
            <div className="card-custom">
              <div className="empty-state">
                <i className="fas fa-industry"></i>
                <p>{isHR ? 'No feedback submitted yet. Share your industry expertise!' : 'No industry feedback received yet'}</p>
              </div>
            </div>
          </div>
        ) : (
          feedback.map(fb => (
            <div className="col-md-6" key={fb._id}>
              <div className="card-custom h-100" style={{border:'1px solid #f3f4f6'}}>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <div style={{fontWeight:700,color:'#1e3a5f',marginBottom:'0.25rem'}}>{fb.courseId?.courseName || 'N/A'}</div>
                    <div style={{fontSize:'0.75rem',color:'#6b7280'}}><i className="fas fa-user me-1"></i>{fb.hrId?.name} • {fb.hrId?.department}</div>
                  </div>
                  <div className="d-flex flex-column align-items-end gap-1">
                    <span style={{background: statusColor[fb.status], color: statusText[fb.status], borderRadius:'6px', padding:'0.2rem 0.6rem', fontSize:'0.7rem', fontWeight:700, textTransform:'capitalize'}}>
                      {fb.status}
                    </span>
                    <div>{ratingStars(fb.rating)}</div>
                  </div>
                </div>

                <div style={{background:'#f8fafc',borderRadius:'8px',padding:'0.75rem',marginBottom:'0.75rem'}}>
                  <div style={{fontWeight:600,fontSize:'0.78rem',color:'#374151',marginBottom:'0.4rem'}}>Suggestion:</div>
                  <p style={{fontSize:'0.82rem',color:'#6b7280',marginBottom:0,lineHeight:1.5}}>{fb.suggestion}</p>
                </div>

                {fb.industryTrends && (
                  <div style={{background:'#eff6ff',borderRadius:'8px',padding:'0.65rem',marginBottom:'0.75rem'}}>
                    <div style={{fontWeight:600,fontSize:'0.78rem',color:'#1d4ed8',marginBottom:'0.3rem'}}>Industry Trends:</div>
                    <p style={{fontSize:'0.8rem',color:'#374151',marginBottom:0}}>{fb.industryTrends}</p>
                  </div>
                )}

                {fb.requiredSkills?.length > 0 && (
                  <div className="mb-3">
                    <div style={{fontWeight:600,fontSize:'0.78rem',color:'#374151',marginBottom:'0.4rem'}}>Required Skills:</div>
                    <div className="d-flex flex-wrap gap-1">
                      {fb.requiredSkills.map((s, i) => (
                        <span key={i} style={{background:'#e0e7ff',color:'#3730a3',borderRadius:'4px',padding:'0.15rem 0.5rem',fontSize:'0.72rem',fontWeight:600}}>{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {fb.adminResponse && (
                  <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:'8px',padding:'0.65rem',marginBottom:'0.75rem'}}>
                    <div style={{fontWeight:600,fontSize:'0.78rem',color:'#065f46',marginBottom:'0.3rem'}}><i className="fas fa-reply me-1"></i>Admin Response:</div>
                    <p style={{fontSize:'0.8rem',color:'#374151',marginBottom:0}}>{fb.adminResponse}</p>
                  </div>
                )}

                <div style={{fontSize:'0.72rem',color:'#9ca3af',marginBottom:'0.75rem'}}>
                  {new Date(fb.createdAt).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})}
                </div>

                <div className="d-flex gap-2">
                  {isAdmin && (
                    <>
                      <button className="btn btn-sm btn-primary-custom flex-grow-1" onClick={() => { setSelectedFb(fb); setResponseForm({status: fb.status, adminResponse: fb.adminResponse || ''}); setShowResponseModal(true); setError(''); }}>
                        <i className="fas fa-reply me-1"></i>Respond
                      </button>
                      <button className="btn btn-sm" style={{background:'#fee2e2',color:'#991b1b',border:'none',borderRadius:'8px'}} onClick={() => handleDelete(fb._id)}>
                        <i className="fas fa-trash"></i>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Submit Feedback Modal */}
      {showModal && (
        <div className="modal show d-block" style={{background:'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Submit Industry Feedback</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}
                  <div className="row g-3">
                    <div className="col-md-8">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Course *</label>
                      <select required className="form-select form-control-custom" value={form.courseId} onChange={e => setForm({...form, courseId: e.target.value})}>
                        <option value="">Select Course</option>
                        {courses.map(c => <option key={c._id} value={c._id}>{c.courseName} ({c.courseCode})</option>)}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Rating</label>
                      <select className="form-select form-control-custom" value={form.rating} onChange={e => setForm({...form, rating: e.target.value})}>
                        {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} Star{r>1?'s':''}</option>)}
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Suggestion / Improvement *</label>
                      <textarea required rows={4} className="form-control form-control-custom" value={form.suggestion}
                        onChange={e => setForm({...form, suggestion: e.target.value})}
                        placeholder="Describe what improvements you'd like to see in this course..." />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Required Industry Skills (comma separated)</label>
                      <input className="form-control form-control-custom" value={form.requiredSkills}
                        onChange={e => setForm({...form, requiredSkills: e.target.value})}
                        placeholder="Docker, Kubernetes, CI/CD, AWS..." />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Industry Trends</label>
                      <textarea rows={2} className="form-control form-control-custom" value={form.industryTrends}
                        onChange={e => setForm({...form, industryTrends: e.target.value})}
                        placeholder="Current trends in your industry relevant to this course..." />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn" style={{borderRadius:'8px'}} onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom"><i className="fas fa-paper-plane me-2"></i>Submit Feedback</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Admin Response Modal */}
      {showResponseModal && (
        <div className="modal show d-block" style={{background:'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Respond to Feedback</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowResponseModal(false)}></button>
              </div>
              <form onSubmit={handleRespond}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}
                  <div style={{background:'#f8fafc',borderRadius:'8px',padding:'0.75rem',marginBottom:'1rem'}}>
                    <div style={{fontWeight:600,marginBottom:'0.4rem'}}>{selectedFb?.courseId?.courseName}</div>
                    <p style={{fontSize:'0.82rem',color:'#6b7280',marginBottom:0}}>{selectedFb?.suggestion}</p>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Update Status</label>
                    <select className="form-select form-control-custom" value={responseForm.status} onChange={e => setResponseForm({...responseForm, status: e.target.value})}>
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="implemented">Implemented</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Admin Response</label>
                    <textarea rows={3} className="form-control form-control-custom" value={responseForm.adminResponse}
                      onChange={e => setResponseForm({...responseForm, adminResponse: e.target.value})}
                      placeholder="Explain what action was taken..." />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn" style={{borderRadius:'8px'}} onClick={() => setShowResponseModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom"><i className="fas fa-save me-2"></i>Save Response</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
