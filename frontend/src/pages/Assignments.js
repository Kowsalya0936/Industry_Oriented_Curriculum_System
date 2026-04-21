import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function Assignments() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showEvalModal, setShowEvalModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', courseId: '', deadline: '', maxMarks: 100 });
  const [submitForm, setSubmitForm] = useState({ content: '', file: null });
  const [evalForm, setEvalForm] = useState({ marks: '', feedback: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewSubs, setViewSubs] = useState(null);

  const isFaculty = ['faculty', 'admin'].includes(user?.role);
  const isStudent = user?.role === 'student';

  useEffect(() => {
    Promise.all([
      axios.get('/api/assignments'),
      axios.get('/api/courses'),
      axios.get('/api/submissions'),
    ]).then(([a, c, s]) => {
      setAssignments(a.data);
      setCourses(c.data);
      setSubmissions(s.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault(); setError('');
    try {
      const res = await axios.post('/api/assignments', form);
      setAssignments(as => [res.data, ...as]);
      setShowModal(false);
      setSuccess('Assignment created!'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Error'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const fd = new FormData();
      fd.append('assignmentId', selectedAssignment._id);
      fd.append('content', submitForm.content);
      if (submitForm.file) fd.append('file', submitForm.file);
      await axios.post('/api/submissions', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const sRes = await axios.get('/api/submissions');
      setSubmissions(sRes.data);
      setShowSubmitModal(false);
      setSuccess('Submitted successfully!'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Submission failed'); }
  };

  const handleEvaluate = async (e) => {
    e.preventDefault(); setError('');
    try {
      await axios.put(`/api/submissions/${selectedSubmission._id}/evaluate`, evalForm);
      const sRes = await axios.get('/api/submissions');
      setSubmissions(sRes.data);
      setShowEvalModal(false);
      setSuccess('Evaluation saved!'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError('Evaluation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete assignment?')) return;
    await axios.delete(`/api/assignments/${id}`);
    setAssignments(as => as.filter(a => a._id !== id));
  };

  const getSubmission = (assignmentId) => submissions.find(s => (s.assignmentId?._id || s.assignmentId) === assignmentId && (s.studentId?._id || s.studentId) === user?._id);
  const getSubmissionsFor = (assignmentId) => submissions.filter(s => (s.assignmentId?._id || s.assignmentId) === assignmentId);

  if (loading) return <Layout title="Assignments"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  return (
    <Layout title="Assignments" subtitle={isFaculty ? "Manage assignments and evaluate submissions" : "View and submit assignments"}>
      {success && <div className="alert alert-success alert-custom mb-3">{success}</div>}
      {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}

      {isFaculty && (
        <div className="d-flex justify-content-end mb-3">
          <button className="btn btn-accent-custom" onClick={() => { setForm({ title:'',description:'',courseId:'',deadline:'',maxMarks:100 }); setShowModal(true); }}>
            <i className="fas fa-plus me-2"></i>Create Assignment
          </button>
        </div>
      )}

      <div className="row g-3">
        {assignments.length === 0 ? (
          <div className="col-12"><div className="card-custom"><div className="empty-state"><i className="fas fa-tasks"></i><p>No assignments yet</p></div></div></div>
        ) : (
          assignments.map(a => {
            const mySubmission = getSubmission(a._id);
            const daysLeft = Math.ceil((new Date(a.deadline) - new Date()) / (1000*60*60*24));
            const subCount = getSubmissionsFor(a._id).length;
            return (
              <div className="col-md-6" key={a._id}>
                <div className="card-custom h-100">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h6 style={{fontWeight:700,color:'#1e3a5f',marginBottom:0}}>{a.title}</h6>
                    <span className={daysLeft < 0 ? 'deadline-soon' : daysLeft < 3 ? 'deadline-soon' : 'deadline-ok'} style={{fontSize:'0.75rem',whiteSpace:'nowrap',marginLeft:'0.5rem'}}>
                      <i className="fas fa-calendar me-1"></i>
                      {daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Due today' : `${daysLeft}d left`}
                    </span>
                  </div>
                  <div style={{fontSize:'0.75rem',color:'#9ca3af',marginBottom:'0.5rem'}}>
                    {a.courseId?.courseName} • Max {a.maxMarks} marks
                  </div>
                  <p style={{fontSize:'0.82rem',color:'#6b7280',marginBottom:'0.75rem'}}>{a.description?.slice(0,120)}...</p>
                  <div style={{fontSize:'0.75rem',color:'#9ca3af',marginBottom:'0.75rem'}}>
                    Deadline: {new Date(a.deadline).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}
                  </div>

                  <div className="d-flex gap-2 flex-wrap">
                    {isStudent && (
                      mySubmission ? (
                        <span className={`badge-custom badge-${mySubmission.status}`}>
                          <i className="fas fa-check me-1"></i>
                          {mySubmission.status === 'evaluated' ? `Submitted • ${mySubmission.marks}/${a.maxMarks}` : 'Submitted'}
                        </span>
                      ) : daysLeft < 0 ? (
                        <span style={{background:'#fee2e2',color:'#991b1b',borderRadius:'6px',padding:'0.25rem 0.6rem',fontSize:'0.75rem',fontWeight:600}}>
                          <i className="fas fa-lock me-1"></i>Deadline Passed
                        </span>
                      ) : (
                        <button className="btn btn-sm btn-primary-custom" onClick={() => { setSelectedAssignment(a); setSubmitForm({content:'',file:null}); setShowSubmitModal(true); setError(''); }}>
                          <i className="fas fa-upload me-1"></i>Submit
                        </button>
                      )
                    )}
                    {isFaculty && (
                      <>
                        <button className="btn btn-sm" style={{background:'#dbeafe',color:'#1d4ed8',border:'none',borderRadius:'8px',fontWeight:600,fontSize:'0.78rem'}}
                          onClick={() => setViewSubs(a._id === viewSubs ? null : a._id)}>
                          <i className="fas fa-eye me-1"></i>{subCount} Submissions
                        </button>
                        <button className="btn btn-sm" style={{background:'#fee2e2',color:'#991b1b',border:'none',borderRadius:'8px'}}
                          onClick={() => handleDelete(a._id)}>
                          <i className="fas fa-trash"></i>
                        </button>
                      </>
                    )}
                  </div>

                  {isFaculty && viewSubs === a._id && (
                    <div style={{marginTop:'1rem',borderTop:'1px solid #f3f4f6',paddingTop:'0.75rem'}}>
                      <div style={{fontWeight:600,fontSize:'0.85rem',marginBottom:'0.5rem'}}>Submissions:</div>
                      {getSubmissionsFor(a._id).length === 0 ? (
                        <div style={{fontSize:'0.8rem',color:'#9ca3af'}}>No submissions yet</div>
                      ) : (
                        getSubmissionsFor(a._id).map(sub => (
                          <div key={sub._id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.5rem',background:'#f8fafc',borderRadius:'6px',marginBottom:'0.35rem'}}>
                            <div>
                              <div style={{fontWeight:600,fontSize:'0.82rem'}}>{sub.studentId?.name}</div>
                              <div style={{fontSize:'0.72rem',color:'#9ca3af'}}>{new Date(sub.submittedAt).toLocaleDateString()}</div>
                            </div>
                            <div className="d-flex gap-2 align-items-center">
                              {sub.status === 'evaluated' ? (
                                <span style={{fontWeight:700,color:'#059669',fontSize:'0.85rem'}}>{sub.marks}/{a.maxMarks}</span>
                              ) : (
                                <button className="btn btn-sm btn-primary-custom" style={{fontSize:'0.72rem',padding:'0.25rem 0.6rem'}}
                                  onClick={() => { setSelectedSubmission(sub); setEvalForm({marks:'',feedback:''}); setShowEvalModal(true); setError(''); }}>
                                  Evaluate
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Assignment Modal */}
      {showModal && (
        <div className="modal show d-block" style={{background:'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create Assignment</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleCreate}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Title *</label>
                      <input required className="form-control form-control-custom" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Description *</label>
                      <textarea required rows={3} className="form-control form-control-custom" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Course *</label>
                      <select required className="form-select form-control-custom" value={form.courseId} onChange={e => setForm({...form, courseId: e.target.value})}>
                        <option value="">Select Course</option>
                        {courses
                          .filter(c => user?.role === 'admin' || c.facultyId?._id === user?._id || c.facultyId === user?._id)
                          .map(c => <option key={c._id} value={c._id}>{c.courseName}</option>)}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Deadline *</label>
                      <input required type="datetime-local" className="form-control form-control-custom" value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} />
                    </div>
                    <div className="col-md-2">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Max Marks</label>
                      <input type="number" className="form-control form-control-custom" value={form.maxMarks} onChange={e => setForm({...form, maxMarks: e.target.value})} />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn" style={{borderRadius:'8px'}} onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom">Create Assignment</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="modal show d-block" style={{background:'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Submit: {selectedAssignment?.title}</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowSubmitModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Your Answer / Response</label>
                    <textarea rows={4} className="form-control form-control-custom" value={submitForm.content}
                      onChange={e => setSubmitForm({...submitForm, content: e.target.value})} placeholder="Write your answer here..." />
                  </div>
                  <div>
                    <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Attach File (Optional)</label>
                    <input type="file" className="form-control form-control-custom" onChange={e => setSubmitForm({...submitForm, file: e.target.files[0]})} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn" style={{borderRadius:'8px'}} onClick={() => setShowSubmitModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom"><i className="fas fa-upload me-2"></i>Submit Assignment</button>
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
                <h5 className="modal-title">Evaluate Submission</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowEvalModal(false)}></button>
              </div>
              <form onSubmit={handleEvaluate}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}
                  <div style={{background:'#f8fafc',borderRadius:'8px',padding:'0.75rem',marginBottom:'1rem'}}>
                    <div style={{fontWeight:600,fontSize:'0.85rem',marginBottom:'0.25rem'}}>Student: {selectedSubmission?.studentId?.name}</div>
                    {selectedSubmission?.content && <div style={{fontSize:'0.82rem',color:'#6b7280'}}>{selectedSubmission.content}</div>}
                    {selectedSubmission?.fileUrl && <a href={selectedSubmission.fileUrl} target="_blank" rel="noreferrer" style={{fontSize:'0.8rem',color:'#1d4ed8'}}>View Attachment</a>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Marks *</label>
                    <input required type="number" min={0} className="form-control form-control-custom" value={evalForm.marks}
                      onChange={e => setEvalForm({...evalForm, marks: e.target.value})} placeholder="Enter marks" />
                  </div>
                  <div>
                    <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Feedback</label>
                    <textarea rows={3} className="form-control form-control-custom" value={evalForm.feedback}
                      onChange={e => setEvalForm({...evalForm, feedback: e.target.value})} placeholder="Provide constructive feedback..." />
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