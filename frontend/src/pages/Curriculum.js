import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function Curriculum() {
  const { user } = useAuth();
  const [curriculum, setCurriculum] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [form, setForm] = useState({ syllabus: '', skillsTaught: '', industryAligned: false, file: null });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    axios.get('/api/curriculum/overview')
      .then(res => setCurriculum(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openEdit = (course) => {
    setSelectedCourse(course);
    setForm({
      syllabus: course.syllabus || '',
      skillsTaught: (course.skillsTaught || []).join(', '),
      industryAligned: course.industryAligned || false,
      file: null
    });
    setShowModal(true); setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault(); setError('');
    try {
      const fd = new FormData();
      fd.append('syllabus', form.syllabus);
      fd.append('skillsTaught', JSON.stringify(form.skillsTaught.split(',').map(s => s.trim()).filter(Boolean)));
      fd.append('industryAligned', form.industryAligned);
      if (form.file) fd.append('syllabusFile', form.file);
      const res = await axios.post(`/api/curriculum/${selectedCourse._id}/syllabus`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setCurriculum(cs => cs.map(c => c._id === selectedCourse._id ? res.data : c));
      setShowModal(false);
      setSuccess('Curriculum updated!'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Update failed'); }
  };

  if (loading) return <Layout title="Curriculum"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  const aligned = curriculum.filter(c => c.industryAligned).length;
  const withSyllabus = curriculum.filter(c => c.syllabus || c.syllabusFile).length;

  return (
    <Layout title="Curriculum Management" subtitle="Manage course syllabuses and align with industry requirements">
      {success && <div className="alert alert-success alert-custom mb-3">{success}</div>}
      {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}

      <div className="row g-3 mb-4">
        {[
          { label: 'Total Courses', value: curriculum.length, icon: 'fa-book', color: 'blue' },
          { label: 'Industry Aligned', value: aligned, icon: 'fa-industry', color: 'green' },
          { label: 'Syllabus Uploaded', value: withSyllabus, icon: 'fa-file-alt', color: 'amber' },
          { label: 'Needs Update', value: curriculum.length - withSyllabus, icon: 'fa-exclamation-circle', color: 'red' },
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
        {curriculum.length === 0 ? (
          <div className="col-12"><div className="card-custom"><div className="empty-state"><i className="fas fa-file-alt"></i><p>No courses found</p></div></div></div>
        ) : (
          curriculum.map(course => (
            <div className="col-md-6" key={course._id}>
              <div className="card-custom h-100">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span style={{background:'#e0e7ff',color:'#3730a3',borderRadius:'6px',padding:'0.15rem 0.5rem',fontSize:'0.72rem',fontWeight:700}}>{course.courseCode}</span>
                      {course.industryAligned && (
                        <span style={{background:'#d1fae5',color:'#065f46',borderRadius:'6px',padding:'0.15rem 0.5rem',fontSize:'0.7rem',fontWeight:700}}>
                          <i className="fas fa-check-circle me-1"></i>Industry Aligned
                        </span>
                      )}
                    </div>
                    <h6 style={{fontWeight:700,color:'#1e3a5f'}}>{course.courseName}</h6>
                    <div style={{fontSize:'0.78rem',color:'#6b7280'}}><i className="fas fa-user me-1"></i>{course.facultyId?.name || 'No Faculty'}</div>
                  </div>
                  {isAdmin && (
                    <button className="btn btn-sm btn-primary-custom" onClick={() => openEdit(course)}>
                      <i className="fas fa-edit me-1"></i>Edit
                    </button>
                  )}
                </div>

                {(course.syllabus || course.syllabusFile) ? (
                  <>
                    {course.syllabus && (
                      <div style={{background:'#f8fafc',borderRadius:'8px',padding:'0.75rem',marginBottom:'0.75rem'}}>
                        <div style={{fontWeight:600,fontSize:'0.8rem',color:'#374151',marginBottom:'0.4rem'}}>Syllabus Overview:</div>
                        <p style={{fontSize:'0.8rem',color:'#6b7280',marginBottom:0,lineHeight:1.5}}>{course.syllabus.slice(0,200)}{course.syllabus.length > 200 ? '...' : ''}</p>
                      </div>
                    )}
                    {course.syllabusFile && (
                      <div className="mt-2" style={{marginBottom:'0.75rem'}}>
                        <a href={`http://localhost:5000${course.syllabusFile}`} target="_blank" rel="noreferrer" style={{fontSize:'0.78rem',color:'#1d4ed8',fontWeight:600}}>
                          <i className="fas fa-download me-1"></i>Download Syllabus File
                        </a>
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{background:'#fff7ed',border:'1px dashed #fb923c',borderRadius:'8px',padding:'0.75rem',marginBottom:'0.75rem',textAlign:'center'}}>
                    <i className="fas fa-exclamation-triangle text-warning me-2"></i>
                    <span style={{fontSize:'0.82rem',color:'#92400e'}}>No syllabus uploaded</span>
                  </div>
                )}

                {course.skillsTaught?.length > 0 && (
                  <div>
                    <div style={{fontSize:'0.75rem',fontWeight:600,color:'#374151',marginBottom:'0.4rem'}}>Skills Covered:</div>
                    <div className="d-flex flex-wrap gap-1">
                      {course.skillsTaught.map((s, i) => (
                        <span key={i} style={{background:'#eff6ff',color:'#1d4ed8',borderRadius:'4px',padding:'0.15rem 0.5rem',fontSize:'0.72rem',fontWeight:600}}>{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal show d-block" style={{background:'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Update Curriculum – {selectedCourse?.courseName}</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSave}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Syllabus Description</label>
                      <textarea rows={5} className="form-control form-control-custom" value={form.syllabus}
                        onChange={e => setForm({...form, syllabus: e.target.value})}
                        placeholder="Describe course topics, learning outcomes, weekly schedule..." />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Skills Taught (comma separated)</label>
                      <input className="form-control form-control-custom" value={form.skillsTaught}
                        onChange={e => setForm({...form, skillsTaught: e.target.value})}
                        placeholder="Python, Machine Learning, TensorFlow, SQL..." />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-600" style={{fontSize:'0.85rem'}}>Upload Syllabus File (PDF/DOC)</label>
                      <input type="file" accept=".pdf,.doc,.docx" className="form-control form-control-custom"
                        onChange={e => setForm({...form, file: e.target.files[0]})} />
                      {selectedCourse?.syllabusFile && !form.file && (
                        <div style={{fontSize:'0.78rem',color:'#059669',marginTop:'0.4rem'}}>
                          <i className="fas fa-check-circle me-1"></i>
                          Current file: <a href={`http://localhost:5000${selectedCourse.syllabusFile}`} target="_blank" rel="noreferrer" style={{color:'#1d4ed8',fontWeight:600}}>View existing file</a> (upload new to replace)
                        </div>
                      )}
                    </div>
                    <div className="col-12">
                      <div className="form-check">
                        <input type="checkbox" className="form-check-input" id="industryAligned"
                          checked={form.industryAligned} onChange={e => setForm({...form, industryAligned: e.target.checked})} />
                        <label className="form-check-label fw-600" htmlFor="industryAligned" style={{fontSize:'0.875rem'}}>
                          Mark as Industry Aligned
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn" style={{borderRadius:'8px'}} onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom"><i className="fas fa-save me-2"></i>Save Curriculum</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}