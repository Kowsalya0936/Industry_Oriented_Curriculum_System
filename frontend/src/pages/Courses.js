import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function Courses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ courseName: '', courseCode: '', description: '', facultyId: '', credits: 3, duration: '', category: '', skillsTaught: '' });

  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [matForm, setMatForm] = useState({ title: '', description: '', type: 'file', videoUrl: '', module: '', files: [] });
  const [uploading, setUploading] = useState(false);

  const [showViewMaterials, setShowViewMaterials] = useState(false);
  const [viewCourse, setViewCourse] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const isAdmin = user?.role === 'admin';
  const isStudent = user?.role === 'student';
  const isFaculty = user?.role === 'faculty';

  const fetchData = async () => {
    try {
      const [cRes, fRes] = await Promise.all([axios.get('/api/courses'), axios.get('/api/users/faculty')]);
      setCourses(cRes.data); setFaculty(fRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => { setEditing(null); setForm({ courseName: '', courseCode: '', description: '', facultyId: '', credits: 3, duration: '', category: '', skillsTaught: '' }); setShowModal(true); setError(''); };
  const openEdit = (c) => { setEditing(c); setForm({ courseName: c.courseName, courseCode: c.courseCode, description: c.description, facultyId: c.facultyId?._id || '', credits: c.credits, duration: c.duration || '', category: c.category || '', skillsTaught: (c.skillsTaught || []).join(', ') }); setShowModal(true); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const data = { ...form, skillsTaught: form.skillsTaught ? form.skillsTaught.split(',').map(s => s.trim()) : [] };
      if (editing) { const res = await axios.put(`/api/courses/${editing._id}`, data); setCourses(cs => cs.map(c => c._id === editing._id ? res.data : c)); }
      else { const res = await axios.post('/api/courses', data); setCourses(cs => [res.data, ...cs]); }
      setShowModal(false); setSuccess(editing ? 'Course updated!' : 'Course created!'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Error saving course'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try { await axios.delete(`/api/courses/${id}`); setCourses(cs => cs.filter(c => c._id !== id)); setSuccess('Course deleted'); setTimeout(() => setSuccess(''), 3000); }
    catch (err) { setError('Failed to delete'); }
  };

  const handleEnroll = async (courseId) => {
    try { await axios.post(`/api/courses/${courseId}/enroll`); setSuccess('Enrolled!'); setTimeout(() => setSuccess(''), 3000); fetchData(); }
    catch (err) { setError(err.response?.data?.message || 'Enrollment failed'); }
  };

  const openMaterialUpload = (course) => { setSelectedCourse(course); setMatForm({ title: '', description: '', type: 'file', videoUrl: '', module: '', files: [] }); setShowMaterialModal(true); setError(''); };

  const handleMaterialUpload = async (e) => {
    e.preventDefault(); setError('');
    if (matForm.type === 'file' && matForm.files.length === 0) { setError('Please select at least one file'); return; }
    if (['youtube', 'video', 'link'].includes(matForm.type) && !matForm.videoUrl) { setError('Please enter a URL'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('title', matForm.title);
      fd.append('description', matForm.description);
      fd.append('type', matForm.type);
      fd.append('module', matForm.module);
      if (matForm.videoUrl) fd.append('videoUrl', matForm.videoUrl);
      if (matForm.type === 'file') Array.from(matForm.files).forEach(f => fd.append('files', f));
      const res = await axios.post(`/api/courses/${selectedCourse._id}/materials`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setCourses(cs => cs.map(c => c._id === selectedCourse._id ? res.data : c));
      setShowMaterialModal(false);
      setSuccess('Material added!'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Upload failed'); }
    finally { setUploading(false); }
  };

  const deleteMaterial = async (courseId, materialId) => {
    if (!window.confirm('Remove this material?')) return;
    try {
      const res = await axios.delete(`/api/courses/${courseId}/materials/${materialId}`);
      setCourses(cs => cs.map(c => c._id === courseId ? res.data : c));
      if (viewCourse?._id === courseId) setViewCourse(res.data);
      setSuccess('Removed!'); setTimeout(() => setSuccess(''), 2000);
    } catch (err) { setError('Delete failed'); }
  };

  const getYoutubeId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
  };

  const typeIcon = { file: 'fa-file-alt', youtube: 'fa-youtube', video: 'fa-video', link: 'fa-link' };
  const typeColor = { file: '#1d4ed8', youtube: '#dc2626', video: '#7c3aed', link: '#059669' };
  const typeBg = { file: '#eff6ff', youtube: '#fef2f2', video: '#f5f3ff', link: '#ecfdf5' };
  const typeLabel = { file: 'File', youtube: 'YouTube', video: 'Video', link: 'Link' };

  const filtered = courses.filter(c =>
    c.courseName?.toLowerCase().includes(search.toLowerCase()) ||
    c.courseCode?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Layout title="Courses"><div className="text-center py-5"><div className="spinner-border text-primary"></div></div></Layout>;

  return (
    <Layout title="Course Management" subtitle="Manage academic courses and study materials">
      {success && <div className="alert alert-success alert-custom mb-3"><i className="fas fa-check-circle me-2"></i>{success}</div>}
      {error && <div className="alert alert-danger alert-custom mb-3"><i className="fas fa-exclamation-circle me-2"></i>{error}</div>}

      <div className="card-custom mb-3">
        <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between">
          <input type="text" className="form-control form-control-custom" placeholder="Search courses..." style={{ width: 240 }} value={search} onChange={e => setSearch(e.target.value)} />
          {isAdmin && <button className="btn btn-accent-custom" onClick={openCreate}><i className="fas fa-plus me-2"></i>New Course</button>}
        </div>
      </div>

      <div className="row g-3">
        {filtered.length === 0 ? (
          <div className="col-12"><div className="card-custom"><div className="empty-state"><i className="fas fa-book"></i><p>No courses found</p></div></div></div>
        ) : (
          filtered.map(course => {
            const isEnrolled = course.enrolledStudents?.some(s => (s._id || s) === user?._id);
            const materialCount = course.studyMaterials?.length || 0;
            const isMyFacultyCourse = isFaculty && course.facultyId?._id === user?._id;

            return (
              <div className="col-md-6 col-lg-4" key={course._id}>
                <div className="card-custom h-100">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <div style={{ background: '#e0e7ff', color: '#3730a3', borderRadius: '6px', padding: '0.2rem 0.6rem', fontSize: '0.72rem', fontWeight: 700, display: 'inline-block', marginBottom: '0.4rem' }}>{course.courseCode}</div>
                      <h6 style={{ fontWeight: 700, color: '#1e3a5f', marginBottom: '0.25rem' }}>{course.courseName}</h6>
                    </div>
                    {course.industryAligned && <span style={{ fontSize: '0.7rem', background: '#d1fae5', color: '#065f46', borderRadius: '4px', padding: '0.15rem 0.4rem', fontWeight: 600, whiteSpace: 'nowrap', marginLeft: '0.5rem' }}>Industry Aligned</span>}
                  </div>

                  <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '0.75rem', lineHeight: 1.5 }}>{course.description?.slice(0, 100)}{course.description?.length > 100 ? '...' : ''}</p>

                  <div className="d-flex gap-3 mb-2" style={{ fontSize: '0.78rem', color: '#6b7280' }}>
                    <span><i className="fas fa-user me-1"></i>{course.facultyId?.name || 'TBA'}</span>
                    <span><i className="fas fa-users me-1"></i>{course.enrolledStudents?.length || 0}</span>
                    <span><i className="fas fa-star me-1"></i>{course.credits} credits</span>
                  </div>

                  {course.skillsTaught?.length > 0 && (
                    <div className="d-flex flex-wrap gap-1 mb-2">
                      {course.skillsTaught.slice(0, 3).map((s, i) => <span key={i} style={{ background: '#f3f4f6', color: '#374151', borderRadius: '4px', padding: '0.1rem 0.4rem', fontSize: '0.7rem' }}>{s}</span>)}
                    </div>
                  )}

                  {/* Material type chips */}
                  {materialCount > 0 && (
                    <div className="d-flex gap-1 mb-2 flex-wrap">
                      {['file', 'youtube', 'video', 'link'].map(t => {
                        const cnt = course.studyMaterials?.filter(m => m.type === t).length;
                        if (!cnt) return null;
                        return <span key={t} style={{ background: typeBg[t], color: typeColor[t], borderRadius: '5px', padding: '0.12rem 0.45rem', fontSize: '0.68rem', fontWeight: 600 }}><i className={`${t === 'youtube' ? 'fab' : 'fas'} ${typeIcon[t]} me-1`}></i>{cnt} {typeLabel[t]}</span>;
                      })}
                    </div>
                  )}

                  <button onClick={() => { setViewCourse(course); setShowViewMaterials(true); }}
                    style={{ background: materialCount > 0 ? '#eff6ff' : '#f8fafc', color: materialCount > 0 ? '#1d4ed8' : '#9ca3af', border: 'none', borderRadius: '6px', padding: '0.3rem 0.75rem', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', marginBottom: '0.75rem' }}>
                    <i className="fas fa-folder-open me-1"></i>
                    {materialCount > 0 ? `${materialCount} Material${materialCount > 1 ? 's' : ''}` : 'No Materials Yet'}
                  </button>

                  <div className="d-flex gap-2 mt-auto pt-2" style={{ borderTop: '1px solid #f3f4f6', flexWrap: 'wrap' }}>
                    {isAdmin && (
                      <>
                        <button className="btn btn-sm btn-primary-custom flex-grow-1" onClick={() => openEdit(course)}><i className="fas fa-edit me-1"></i>Edit</button>
                        <button className="btn btn-sm" style={{ background: '#ecfdf5', color: '#065f46', border: 'none', borderRadius: '8px', fontWeight: 600 }} onClick={() => openMaterialUpload(course)}><i className="fas fa-upload me-1"></i>Material</button>
                        <button className="btn btn-sm" style={{ background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px' }} onClick={() => handleDelete(course._id)}><i className="fas fa-trash"></i></button>
                      </>
                    )}
                    {isFaculty && (
                      <button className="btn btn-sm w-100"
                        style={{ background: isMyFacultyCourse ? '#ecfdf5' : '#f3f4f6', color: isMyFacultyCourse ? '#065f46' : '#9ca3af', border: 'none', borderRadius: '8px', fontWeight: 600 }}
                        onClick={() => isMyFacultyCourse && openMaterialUpload(course)} disabled={!isMyFacultyCourse}>
                        <i className="fas fa-upload me-1"></i>{isMyFacultyCourse ? 'Add Material' : 'Not Your Course'}
                      </button>
                    )}
                    {isStudent && (
                      <button className={`btn btn-sm w-100 ${isEnrolled ? '' : 'btn-accent-custom'}`}
                        style={isEnrolled ? { background: '#d1fae5', color: '#065f46', border: 'none', borderRadius: '8px', fontWeight: 600 } : {}}
                        onClick={() => !isEnrolled && handleEnroll(course._id)} disabled={isEnrolled}>
                        {isEnrolled ? <><i className="fas fa-check me-1"></i>Enrolled</> : <><i className="fas fa-sign-in-alt me-1"></i>Enroll</>}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ── Create/Edit Course Modal ── */}
      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editing ? 'Edit Course' : 'Create New Course'}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}
                  <div className="row g-3">
                    <div className="col-md-8"><label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Course Name *</label><input required className="form-control form-control-custom" value={form.courseName} onChange={e => setForm({ ...form, courseName: e.target.value })} placeholder="e.g. Data Structures" /></div>
                    <div className="col-md-4"><label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Course Code *</label><input required className="form-control form-control-custom" value={form.courseCode} onChange={e => setForm({ ...form, courseCode: e.target.value })} placeholder="e.g. CS301" /></div>
                    <div className="col-12"><label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Description *</label><textarea required rows={3} className="form-control form-control-custom" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
                    <div className="col-md-6"><label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Assign Faculty</label><select className="form-select form-control-custom" value={form.facultyId} onChange={e => setForm({ ...form, facultyId: e.target.value })}><option value="">-- Select Faculty --</option>{faculty.map(f => <option key={f._id} value={f._id}>{f.name}</option>)}</select></div>
                    <div className="col-md-3"><label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Credits</label><input type="number" min={1} max={6} className="form-control form-control-custom" value={form.credits} onChange={e => setForm({ ...form, credits: e.target.value })} /></div>
                    <div className="col-md-3"><label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Duration</label><input className="form-control form-control-custom" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 16 weeks" /></div>
                    <div className="col-md-6"><label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Category</label><input className="form-control form-control-custom" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="e.g. Core, Elective" /></div>
                    <div className="col-md-6"><label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Skills Taught (comma separated)</label><input className="form-control form-control-custom" value={form.skillsTaught} onChange={e => setForm({ ...form, skillsTaught: e.target.value })} placeholder="Python, ML, SQL" /></div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn" style={{ borderRadius: '8px' }} onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom">{editing ? 'Update Course' : 'Create Course'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Material Modal ── */}
      {showMaterialModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title"><i className="fas fa-plus-circle me-2"></i>Add Study Material</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowMaterialModal(false)}></button>
              </div>
              <form onSubmit={handleMaterialUpload}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}

                  {/* Course info banner */}
                  <div style={{ background: '#f0f4f8', borderRadius: '8px', padding: '0.75rem', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 36, height: 36, background: '#1e3a5f', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                      <i className="fas fa-book"></i>
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: '#1e3a5f', fontSize: '0.9rem' }}>{selectedCourse?.courseName}</div>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{selectedCourse?.courseCode}</div>
                    </div>
                  </div>

                  <div className="row g-3">
                    {/* Type Selector */}
                    <div className="col-12">
                      <label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Material Type *</label>
                      <div className="d-flex gap-2 flex-wrap">
                        {[
                          { val: 'file', icon: 'fa-file-alt', label: 'Upload Files', fab: false },
                          { val: 'youtube', icon: 'fa-youtube', label: 'YouTube Video', fab: true },
                          { val: 'video', icon: 'fa-video', label: 'Video Link', fab: false },
                          { val: 'link', icon: 'fa-link', label: 'Web Link', fab: false },
                        ].map(t => (
                          <button key={t.val} type="button" onClick={() => setMatForm({ ...matForm, type: t.val })}
                            style={{ padding: '0.55rem 1rem', borderRadius: '10px', border: `2px solid ${matForm.type === t.val ? typeColor[t.val] : '#e5e7eb'}`, background: matForm.type === t.val ? typeBg[t.val] : '#fff', color: matForm.type === t.val ? typeColor[t.val] : '#6b7280', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.15s' }}>
                            <i className={`${t.fab ? 'fab' : 'fas'} ${t.icon}`}></i>{t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="col-md-8">
                      <label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Title *</label>
                      <input required className="form-control form-control-custom" placeholder="e.g. Introduction to Linked Lists" value={matForm.title} onChange={e => setMatForm({ ...matForm, title: e.target.value })} />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Module / Week</label>
                      <input className="form-control form-control-custom" placeholder="e.g. Module 1" value={matForm.module} onChange={e => setMatForm({ ...matForm, module: e.target.value })} />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>Description</label>
                      <textarea rows={2} className="form-control form-control-custom" placeholder="What will students learn from this material?" value={matForm.description} onChange={e => setMatForm({ ...matForm, description: e.target.value })} />
                    </div>

                    {/* File Upload — multiple */}
                    {matForm.type === 'file' && (
                      <div className="col-12">
                        <label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>
                          Upload Files * <span style={{ color: '#9ca3af', fontWeight: 400 }}>(PDF, DOC, PPT, ZIP — select multiple)</span>
                        </label>
                        <input type="file" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip,.rar" className="form-control form-control-custom"
                          onChange={e => setMatForm({ ...matForm, files: e.target.files })} />
                        {matForm.files?.length > 0 && (
                          <div className="mt-2 d-flex flex-column gap-1">
                            {Array.from(matForm.files).map((f, i) => (
                              <div key={i} style={{ background: '#f0fdf4', borderRadius: '6px', padding: '0.4rem 0.75rem', fontSize: '0.78rem', color: '#065f46', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <i className="fas fa-check-circle"></i>
                                <span style={{ flex: 1 }}>{f.name}</span>
                                <span style={{ color: '#9ca3af' }}>{(f.size / 1024).toFixed(1)} KB</span>
                              </div>
                            ))}
                            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.2rem' }}>
                              <i className="fas fa-info-circle me-1"></i>{matForm.files.length} file{matForm.files.length > 1 ? 's' : ''} selected
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* YouTube */}
                    {matForm.type === 'youtube' && (
                      <div className="col-12">
                        <label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>YouTube URL *</label>
                        <input className="form-control form-control-custom" placeholder="https://www.youtube.com/watch?v=..." value={matForm.videoUrl} onChange={e => setMatForm({ ...matForm, videoUrl: e.target.value })} />
                        {matForm.videoUrl && getYoutubeId(matForm.videoUrl) && (
                          <div style={{ marginTop: '0.75rem', borderRadius: '10px', overflow: 'hidden', border: '1px solid #e5e7eb' }}>
                            <iframe width="100%" height="200" src={`https://www.youtube.com/embed/${getYoutubeId(matForm.videoUrl)}`} title="Preview" frameBorder="0" allowFullScreen />
                            <div style={{ background: '#f0fdf4', padding: '0.4rem 0.75rem', fontSize: '0.75rem', color: '#065f46' }}>
                              <i className="fas fa-check-circle me-1"></i>Valid YouTube video — preview shown above
                            </div>
                          </div>
                        )}
                        {matForm.videoUrl && !getYoutubeId(matForm.videoUrl) && (
                          <div style={{ marginTop: '0.4rem', fontSize: '0.75rem', color: '#dc2626' }}>
                            <i className="fas fa-exclamation-circle me-1"></i>Invalid YouTube URL. Use format: youtube.com/watch?v=... or youtu.be/...
                          </div>
                        )}
                      </div>
                    )}

                    {/* Video / Link */}
                    {(matForm.type === 'video' || matForm.type === 'link') && (
                      <div className="col-12">
                        <label className="form-label fw-600" style={{ fontSize: '0.85rem' }}>{matForm.type === 'video' ? 'Video URL *' : 'Web Link URL *'}</label>
                        <input className="form-control form-control-custom"
                          placeholder={matForm.type === 'video' ? 'https://drive.google.com/file/...' : 'https://docs.example.com/...'}
                          value={matForm.videoUrl} onChange={e => setMatForm({ ...matForm, videoUrl: e.target.value })} />
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.35rem' }}>
                          {matForm.type === 'video'
                            ? '💡 Supports Google Drive, Vimeo, or any direct video link'
                            : '💡 Any website, article, documentation or resource URL'}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn" style={{ borderRadius: '8px' }} onClick={() => setShowMaterialModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom" disabled={uploading}>
                    {uploading ? <><span className="spinner-border spinner-border-sm me-2"></span>Uploading...</> : <><i className="fas fa-plus me-2"></i>Add Material</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── View Materials Modal ── */}
      {showViewMaterials && viewCourse && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-custom">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title"><i className="fas fa-folder-open me-2"></i>Study Materials</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowViewMaterials(false)}></button>
              </div>
              <div className="modal-body p-4">
                <div style={{ background: '#f0f4f8', borderRadius: '8px', padding: '0.75rem', marginBottom: '1.2rem' }}>
                  <div style={{ fontWeight: 700, color: '#1e3a5f' }}>{viewCourse.courseName}</div>
                  <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{viewCourse.courseCode} · {viewCourse.studyMaterials?.length || 0} materials</div>
                </div>

                {!viewCourse.studyMaterials?.length ? (
                  <div className="empty-state"><i className="fas fa-folder-open"></i><p>No study materials yet</p></div>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {viewCourse.studyMaterials.map((mat, i) => (
                      <div key={mat._id || i} style={{ border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>

                        {/* Header */}
                        <div style={{ padding: '0.85rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ width: 38, height: 38, borderRadius: '9px', background: typeBg[mat.type] || '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: typeColor[mat.type] || '#1d4ed8', flexShrink: 0 }}>
                            <i className={`${mat.type === 'youtube' ? 'fab' : 'fas'} ${typeIcon[mat.type] || 'fa-file'}`}></i>
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e3a5f' }}>{mat.title}</div>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.2rem', flexWrap: 'wrap' }}>
                              <span style={{ background: typeBg[mat.type], color: typeColor[mat.type], borderRadius: '4px', padding: '0.1rem 0.4rem', fontSize: '0.68rem', fontWeight: 700 }}>{typeLabel[mat.type]}</span>
                              {mat.module && <span style={{ background: '#f3f4f6', color: '#374151', borderRadius: '4px', padding: '0.1rem 0.4rem', fontSize: '0.68rem', fontWeight: 600 }}>{mat.module}</span>}
                              {mat.uploadedBy?.name && <span style={{ fontSize: '0.7rem', color: '#9ca3af' }}>by {mat.uploadedBy.name}</span>}
                            </div>
                          </div>
                          {(isAdmin || isFaculty) && (
                            <button onClick={() => deleteMaterial(viewCourse._id, mat._id)}
                              style={{ background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '7px', padding: '0.3rem 0.6rem', fontSize: '0.78rem', cursor: 'pointer', flexShrink: 0 }}>
                              <i className="fas fa-trash"></i>
                            </button>
                          )}
                        </div>

                        {/* Description */}
                        {mat.description && (
                          <div style={{ padding: '0 1rem 0.75rem', fontSize: '0.82rem', color: '#6b7280', lineHeight: 1.6 }}>
                            {mat.description}
                          </div>
                        )}

                        {/* YouTube embed */}
                        {mat.type === 'youtube' && mat.youtubeId && (
                          <div style={{ padding: '0 1rem 1rem' }}>
                            <iframe width="100%" height="220" src={`https://www.youtube.com/embed/${mat.youtubeId}`} title={mat.title} frameBorder="0" allowFullScreen style={{ borderRadius: '8px' }} />
                          </div>
                        )}

                        {/* YouTube fallback link (no ID extracted) */}
                        {mat.type === 'youtube' && !mat.youtubeId && mat.videoUrl && (
                          <div style={{ padding: '0 1rem 1rem' }}>
                            <a href={mat.videoUrl} target="_blank" rel="noreferrer"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#dc2626', color: '#fff', borderRadius: '8px', padding: '0.5rem 1rem', fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }}>
                              <i className="fab fa-youtube"></i>Watch on YouTube
                            </a>
                          </div>
                        )}

                        {/* Video / Link button */}
                        {(mat.type === 'video' || mat.type === 'link') && mat.videoUrl && (
                          <div style={{ padding: '0 1rem 1rem' }}>
                            <a href={mat.videoUrl} target="_blank" rel="noreferrer"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: typeColor[mat.type], color: '#fff', borderRadius: '8px', padding: '0.5rem 1rem', fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }}>
                              <i className={`fas ${mat.type === 'video' ? 'fa-play-circle' : 'fa-external-link-alt'}`}></i>
                              {mat.type === 'video' ? 'Watch Video' : 'Open Link'}
                            </a>
                          </div>
                        )}

                        {/* Files list */}
                        {mat.type === 'file' && (
                          <div style={{ padding: '0 1rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                            {mat.files?.length > 0 ? (
                              mat.files.map((f, fi) => (
                                <a key={fi} href={f.fileUrl} target="_blank" rel="noreferrer"
                                  style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '0.5rem 0.85rem', textDecoration: 'none' }}>
                                  <i className="fas fa-file-alt" style={{ color: '#1d4ed8', fontSize: '0.9rem' }}></i>
                                  <span style={{ fontSize: '0.82rem', color: '#1e3a5f', fontWeight: 600, flex: 1 }}>{f.fileName}</span>
                                  <span style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{f.fileSize}</span>
                                  <i className="fas fa-download" style={{ color: '#6b7280', fontSize: '0.8rem' }}></i>
                                </a>
                              ))
                            ) : mat.fileUrl ? (
                              <a href={mat.fileUrl} target="_blank" rel="noreferrer"
                                style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '0.5rem 0.85rem', textDecoration: 'none' }}>
                                <i className="fas fa-file-alt" style={{ color: '#1d4ed8' }}></i>
                                <span style={{ fontSize: '0.82rem', color: '#1e3a5f', fontWeight: 600 }}>Download File</span>
                                <i className="fas fa-download" style={{ color: '#6b7280', marginLeft: 'auto' }}></i>
                              </a>
                            ) : null}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                {(isFaculty || isAdmin) && (
                  <button className="btn btn-primary-custom" onClick={() => { setShowViewMaterials(false); openMaterialUpload(viewCourse); }}>
                    <i className="fas fa-plus me-2"></i>Add More Materials
                  </button>
                )}
                <button className="btn" style={{ borderRadius: '8px' }} onClick={() => setShowViewMaterials(false)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}