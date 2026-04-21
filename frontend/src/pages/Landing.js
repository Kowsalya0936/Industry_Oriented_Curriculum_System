import React from 'react';
import heroBg from '../assets/hero-bg.jpg';
import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();

  const features = [
    { icon: 'fa-book-open', title: 'Smart Curriculum', desc: 'Courses designed around real industry needs and emerging technologies.', color: '#3b82f6' },
    { icon: 'fa-industry', title: 'Industry Feedback', desc: 'Direct input from HR professionals to keep curriculum up to date.', color: '#f59e0b' },
    { icon: 'fa-briefcase', title: 'Internship Tracking', desc: 'Track and evaluate student internships with weekly reports.', color: '#10b981' },
    { icon: 'fa-certificate', title: 'Skills & Certifications', desc: 'Monitor student skills and certifications verified by mentors.', color: '#8b5cf6' },
    { icon: 'fa-project-diagram', title: 'Project-Based Learning', desc: 'Hands-on projects evaluated by faculty and industry mentors.', color: '#ef4444' },
    { icon: 'fa-university', title: 'Board of Studies', desc: 'Structured curriculum revision workflow with meeting management.', color: '#06b6d4' },
  ];

  const roles = [
    { icon: 'fa-user-shield', title: 'Admin', desc: 'Manage users, courses, curriculum and the entire system.', color: '#7c3aed', bg: '#f5f3ff' },
    { icon: 'fa-chalkboard-teacher', title: 'Faculty', desc: 'Create assignments, evaluate projects and track student progress.', color: '#1d4ed8', bg: '#eff6ff' },
    { icon: 'fa-user-graduate', title: 'Student', desc: 'Enroll in courses, submit work and monitor your growth.', color: '#059669', bg: '#ecfdf5' },
    { icon: 'fa-industry', title: 'Industry', desc: 'Review curriculum, suggest skills and mentor students.', color: '#d97706', bg: '#fffbeb' },
  ];

  const steps = [
    { num: '01', title: 'Register & Login', desc: 'Create your account and access your role-specific dashboard instantly.' },
    { num: '02', title: 'Engage & Learn', desc: 'Students enroll in courses, submit assignments, track internships and skills.' },
    { num: '03', title: 'Improve Together', desc: 'Industry experts review and suggest improvements — admin updates curriculum.' },
  ];

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: '#fff', minHeight: '100vh', overflowX: 'hidden' }}>

      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css" />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        .landing-body { font-family: 'DM Sans', sans-serif; }
        .sora { font-family: 'Sora', sans-serif; }
        .hero-bg {
          position: relative; overflow: hidden;
          background-size: cover;
          background-position: center;
        }
        .hero-bg::before {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(12,30,53,0.93) 0%, rgba(30,58,95,0.85) 50%, rgba(45,90,142,0.78) 100%);
          z-index: 1;
        }
        .hero-bg::after {
          content: ''; display: none;
        }
        .nav-link-land { color: rgba(255,255,255,0.75); font-size: 0.9rem; font-weight: 500; cursor: pointer; transition: color 0.2s; text-decoration: none; }
        .nav-link-land:hover { color: #fff; }
        .btn-amber { background: linear-gradient(135deg, #f59e0b, #f97316); color: #fff; border: none; border-radius: 10px; padding: 0.75rem 2rem; font-weight: 700; font-size: 0.95rem; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 15px rgba(245,158,11,0.4); }
        .btn-amber:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(245,158,11,0.5); }
        .btn-outline-white { background: transparent; color: #fff; border: 2px solid rgba(255,255,255,0.4); border-radius: 10px; padding: 0.72rem 1.8rem; font-weight: 600; font-size: 0.95rem; cursor: pointer; transition: all 0.2s; }
        .btn-outline-white:hover { background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.7); }
        .feature-card { background: #fff; border-radius: 16px; padding: 1.75rem; border: 1px solid #e5e7eb; transition: all 0.25s; cursor: default; }
        .feature-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.1); border-color: transparent; }
        .role-card { border-radius: 16px; padding: 1.5rem; transition: all 0.25s; }
        .role-card:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(0,0,0,0.08); }
        .step-num { font-family: 'Sora', sans-serif; font-size: 3.5rem; font-weight: 800; color: #f59e0b; line-height: 1; opacity: 0.9; }
        .stat-item { text-align: center; }
        .stat-val { font-family: 'Sora', sans-serif; font-size: 2.5rem; font-weight: 800; color: #fff; line-height: 1; }
        .stat-lbl { font-size: 0.82rem; color: rgba(255,255,255,0.6); margin-top: 0.25rem; }
        .badge-chip { display: inline-flex; align-items: center; gap: 0.4rem; background: rgba(245,158,11,0.15); border: 1px solid rgba(245,158,11,0.3); color: #fbbf24; border-radius: 20px; padding: 0.35rem 0.9rem; font-size: 0.78rem; font-weight: 600; margin-bottom: 1.2rem; }
        .section-title { font-family: 'Sora', sans-serif; font-size: 2.2rem; font-weight: 800; color: #0f1e2e; letter-spacing: -0.03em; margin-bottom: 0.75rem; }
        .section-sub { font-size: 1rem; color: #6b7280; max-width: 560px; margin: 0 auto; line-height: 1.7; }
        footer a { color: rgba(255,255,255,0.5); text-decoration: none; font-size: 0.85rem; }
        footer a:hover { color: #fff; }
      `}</style>

      {/* NAVBAR */}
      <div className="hero-bg" style={{ backgroundImage: `url(${heroBg})` }}>
        <nav style={{ padding: '1.2rem 5%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg,#f59e0b,#f97316)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.1rem', boxShadow: '0 4px 12px rgba(245,158,11,0.4)' }}>
              <i className="fas fa-graduation-cap"></i>
            </div>
            <div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.2rem', color: '#fff', letterSpacing: '-0.02em' }}>Nexora</div>
              <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Curriculum System</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <a className="nav-link-land" href="#features">Features</a>
            <a className="nav-link-land" href="#roles">Roles</a>
            <a className="nav-link-land" href="#how">How it Works</a>
            <button className="btn-outline-white" style={{ padding: '0.55rem 1.4rem', fontSize: '0.85rem' }} onClick={() => navigate('/register')}>
              <i className="fas fa-user-plus me-2"></i>Register Now
            </button>
            <button className="btn-amber" style={{ padding: '0.55rem 1.4rem', fontSize: '0.85rem' }} onClick={() => navigate('/login')}>
              <i className="fas fa-sign-in-alt me-2"></i>Login
            </button>
          </div>
        </nav>

        {/* HERO */}
        <div style={{ padding: '5rem 5% 6rem', textAlign: 'center', position: 'relative', zIndex: 5 }}>

          <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', fontWeight: 800, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1.15, marginBottom: '1.5rem', maxWidth: 820, margin: '0 auto 1.5rem' }}>
            Where <span style={{ color: '#fbbf24' }}>Learning</span> Meets<br />Industry Excellence
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.65)', maxWidth: 580, margin: '0 auto 2.5rem', lineHeight: 1.75 }}>
            Nexora bridges the gap between academic education and real-world industry requirements — empowering students to graduate job-ready.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-amber" onClick={() => navigate('/register')}>
              <i className="fas fa-user-plus me-2"></i>Get Started Free
            </button>
            <button className="btn-outline-white" onClick={() => navigate('/login')}>
              <i className="fas fa-sign-in-alt me-2"></i>Sign In
            </button>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', marginTop: '4rem', flexWrap: 'wrap', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '3rem' }}>
            {[
              { val: '4', lbl: 'User Roles' },
              { val: '10+', lbl: 'Core Modules' },
              { val: '360°', lbl: 'Feedback Loop' },
              { val: '100%', lbl: 'Industry Aligned' },
            ].map(s => (
              <div className="stat-item" key={s.lbl}>
                <div className="stat-val">{s.val}</div>
                <div className="stat-lbl">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div id="features" style={{ padding: '5rem 5%', background: '#f8fafc' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div className="badge-chip" style={{ margin: '0 auto 1rem', background: 'rgba(59,130,246,0.1)', borderColor: 'rgba(59,130,246,0.25)', color: '#3b82f6' }}>
            <i className="fas fa-bolt"></i> Platform Features
          </div>
          <h2 className="section-title">Everything You Need</h2>
          <p className="section-sub">A complete ecosystem for managing curriculum, tracking progress, and bridging academia with industry.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', maxWidth: 1100, margin: '0 auto' }}>
          {features.map(f => (
            <div className="feature-card" key={f.title}>
              <div style={{ width: 48, height: 48, borderRadius: '12px', background: `${f.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', color: f.color, marginBottom: '1rem' }}>
                <i className={`fas ${f.icon}`}></i>
              </div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem', color: '#0f1e2e', marginBottom: '0.5rem' }}>{f.title}</div>
              <div style={{ fontSize: '0.85rem', color: '#6b7280', lineHeight: 1.65 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ROLES */}
      <div id="roles" style={{ padding: '5rem 5%', background: '#fff' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div className="badge-chip" style={{ margin: '0 auto 1rem' }}>
            <i className="fas fa-users"></i> User Roles
          </div>
          <h2 className="section-title">Built for Everyone</h2>
          <p className="section-sub">Each role gets a tailored dashboard and feature set — no clutter, just what matters.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', maxWidth: 1000, margin: '0 auto' }}>
          {roles.map(r => (
            <div className="role-card" key={r.title} style={{ background: r.bg, border: `1px solid ${r.color}20` }}>
              <div style={{ width: 50, height: 50, borderRadius: '14px', background: `${r.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', color: r.color, marginBottom: '1rem' }}>
                <i className={`fas ${r.icon}`}></i>
              </div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1.05rem', color: '#0f1e2e', marginBottom: '0.5rem' }}>{r.title}</div>
              <div style={{ fontSize: '0.84rem', color: '#6b7280', lineHeight: 1.6 }}>{r.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div id="how" style={{ padding: '5rem 5%', background: '#f8fafc' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div className="badge-chip" style={{ margin: '0 auto 1rem', background: 'rgba(16,185,129,0.1)', borderColor: 'rgba(16,185,129,0.25)', color: '#10b981' }}>
            <i className="fas fa-map-signs"></i> Simple Process
          </div>
          <h2 className="section-title">How It Works</h2>
          <p className="section-sub">Get started in minutes and experience a smarter way to manage curriculum and track student growth.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem', maxWidth: 900, margin: '0 auto' }}>
          {steps.map((s, i) => (
            <div key={s.num} style={{ textAlign: 'center', padding: '2rem 1.5rem', borderRadius: '16px', background: '#f8fafc', border: '1px solid #e5e7eb' }}>
              <div className="step-num">{s.num}</div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#0f1e2e', margin: '0.75rem 0 0.5rem' }}>{s.title}</div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280', lineHeight: 1.65 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA BANNER */}
      <div style={{ background: 'linear-gradient(135deg,#0c1e35,#1e3a5f)', padding: '4rem 5%', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '2rem', color: '#fff', marginBottom: '1rem', letterSpacing: '-0.02em' }}>
          Ready to Get Started?
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1rem', marginBottom: '2rem' }}>
          Join Nexora and experience industry-aligned education today.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn-amber" onClick={() => navigate('/register')}>
            <i className="fas fa-user-plus me-2"></i>Create Account
          </button>
          <button className="btn-outline-white" onClick={() => navigate('/login')}>
            <i className="fas fa-sign-in-alt me-2"></i>Sign In
          </button>
        </div>
      </div>

      {/* FOOTER */}
      <footer style={{ background: '#0c1e35', padding: '2rem 5%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg,#f59e0b,#f97316)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.85rem' }}>
            <i className="fas fa-graduation-cap"></i>
          </div>
          <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: '#fff', fontSize: '1rem' }}>Nexora</span>
        </div>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem' }}>
          © 2026 Nexora · Industry-Oriented Curriculum System
        </div>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <a href="#features">Features</a>
          <a href="#roles">Roles</a>
          <a href="#how">How it Works</a>
        </div>
      </footer>
    </div>
  );
}