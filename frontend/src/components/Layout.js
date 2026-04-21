import React from 'react';
import Sidebar from './Sidebar';

export default function Layout({ children, title, subtitle }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-title">
            <h4>{title}</h4>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="text-muted" style={{fontSize:'0.8rem'}}>
              <i className="fas fa-circle text-success me-1" style={{fontSize:'0.5rem'}}></i>
              System Online
            </span>
          </div>
        </div>
        <div className="page-content">
          {children}
        </div>
      </div>
    </div>
  );
}
