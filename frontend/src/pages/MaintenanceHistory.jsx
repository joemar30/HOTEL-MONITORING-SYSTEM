import React, { useState, useEffect } from 'react';
import { maintenanceAPI } from '../api/api';
import { Wrench, Clock, CheckCircle, AlertTriangle, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

const priorityConfig = {
  LOW:    { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  MEDIUM: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  HIGH:   { color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  URGENT: { color: '#7c3aed', bg: 'rgba(124,58,237,0.1)' },
};

const statusConfig = {
  PENDING:     { label: 'Pending Review', cls: 'badge-pending',  icon: <Clock size={14} /> },
  IN_PROGRESS: { label: 'In Progress',    cls: 'badge-approved', icon: <Wrench size={14} /> },
  RESOLVED:    { label: 'Resolved',       cls: 'badge-completed', icon: <CheckCircle size={14} /> },
};

export default function MaintenanceHistory() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    maintenanceAPI.getAll()
      .then(res => {
        // Filting for the user is handled by checking the reporter or we rely on backend logic
        // If the backend returns all reports, we need a 'getMy' endpoint. 
        // Let's check backend maintenanceController.
        setReports(res.data.reports || []);
      })
      .catch(() => toast.error('Failed to load maintenance history'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="admin-page fade-in">
      <div className="container">
        <div style={{ marginBottom: '40px' }}>
          <h1 className="section-title">My <span className="gold-text">Reported Issues</span></h1>
          <div className="gold-line" />
          <p className="section-subtitle">Track the status of your room maintenance requests</p>
        </div>

        {reports.length === 0 ? (
          <div className="empty-state">
            <MessageSquare size={48} style={{ opacity: 0.1, marginBottom: '20px' }} />
            <h3>No reports found</h3>
            <p>You haven't reported any issues yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {reports.map(r => {
              const stat = statusConfig[r.status] || statusConfig.PENDING;
              const prio = priorityConfig[r.priority] || priorityConfig.LOW;
              
              return (
                <div key={r.id} className="card" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 700, color: 'var(--color-gold)' }}>Room #{r.room?.roomNumber}</span>
                        <span className="badge" style={{ background: prio.bg, color: prio.color }}>{r.priority} Priority</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-3)' }}>
                        Reported on {new Date(r.recordedAt).toLocaleString()}
                      </div>
                    </div>
                    <span className={`badge ${stat.cls}`} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {stat.icon} {stat.label}
                    </span>
                  </div>
                  
                  <div style={{ background: 'var(--color-bg-3)', padding: '16px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
                    <p style={{ fontSize: '0.95rem', color: 'var(--color-text)' }}>{r.issue}</p>
                  </div>
                  
                  {r.status === 'RESOLVED' && r.resolvedAt && (
                    <div style={{ marginTop: '16px', fontSize: '0.85rem', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle size={14} /> Resolved at {new Date(r.resolvedAt).toLocaleString()}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
