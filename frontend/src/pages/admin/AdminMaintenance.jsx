import { useEffect, useState } from 'react';
import { maintenanceAPI } from '../../api/api';
import { Wrench, Clock, CheckCircle, AlertTriangle, AlertCircle, Filter, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './Admin.css';

const priorityConfig = {
  LOW:    { color: '#3b82f6', icon: <Clock size={14} /> },
  MEDIUM: { color: '#f59e0b', icon: <AlertTriangle size={14} /> },
  HIGH:   { color: '#ef4444', icon: <AlertCircle size={14} /> },
  URGENT: { color: '#7c3aed', icon: <AlertCircle size={14} /> },
};

const statusConfig = {
  PENDING:     { label: 'Pending',     cls: 'badge-pending' },
  IN_PROGRESS: { label: 'In Progress', cls: 'badge-approved' },
  RESOLVED:    { label: 'Resolved',    cls: 'badge-completed' },
};

export default function AdminMaintenance() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const fetchReports = async () => {
    try {
      const res = await maintenanceAPI.getAll();
      setReports(res.data.reports);
    } catch {
      toast.error('Failed to load maintenance reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await maintenanceAPI.updateStatus(id, newStatus);
      toast.success(`Report marked as ${newStatus}`);
      fetchReports();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filtered = filter === 'ALL' ? reports : reports.filter(r => r.status === filter);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="admin-page fade-in">
      <div className="container">
        <div className="admin-page-header">
          <div>
            <h1 className="section-title">Room <span className="gold-text">Maintenance</span></h1>
            <div className="gold-line" />
            <p className="section-subtitle">Track and manage room issues and complaints</p>
          </div>
        </div>

        <div className="admin-toolbar">
          <div style={{ display: 'flex', gap: '8px' }}>
            {['ALL', 'PENDING', 'IN_PROGRESS', 'RESOLVED'].map(s => (
              <button 
                key={s} 
                className={`btn ${filter === s ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => setFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '32px' }}>
          <div className="stat-card">
            <div className="stat-card-val" style={{ color: 'var(--color-error)' }}>
              {reports.filter(r => r.status === 'PENDING').length}
            </div>
            <div className="stat-card-label">Pending Issues</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-val" style={{ color: 'var(--color-warning)' }}>
              {reports.filter(r => r.status === 'IN_PROGRESS').length}
            </div>
            <div className="stat-card-label">In Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-val" style={{ color: 'var(--color-success)' }}>
              {reports.filter(r => r.status === 'RESOLVED').length}
            </div>
            <div className="stat-card-label">Resolved Today</div>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Room</th>
                <th>Priority</th>
                <th>Issue Description</th>
                <th>Reported By</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const prio = priorityConfig[r.priority] || priorityConfig.LOW;
                const stat = statusConfig[r.status] || statusConfig.PENDING;
                return (
                  <tr key={r.id}>
                    <td>
                      <span style={{ fontWeight: 700, color: 'var(--color-gold)' }}>#{r.room?.roomNumber}</span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-3)' }}>{r.room?.type}</div>
                    </td>
                    <td>
                      <span style={{ 
                        display: 'flex', alignItems: 'center', gap: '5px', 
                        color: prio.color, fontWeight: 700, fontSize: '0.8rem' 
                      }}>
                        {prio.icon} {r.priority}
                      </span>
                    </td>
                    <td style={{ maxWidth: '300px' }}>
                      <div style={{ fontSize: '0.9rem' }}>{r.issue}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--color-text-3)', marginTop: '4px' }}>
                        Recorded: {new Date(r.recordedAt).toLocaleString()}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem' }}>{r.reportedBy?.name || 'Guest'}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--color-text-3)' }}>{r.reportedBy?.email}</div>
                    </td>
                    <td>
                      <span className={`badge ${stat.cls}`}>{stat.label}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {r.status === 'PENDING' && (
                          <button 
                            className="btn btn-primary btn-sm" 
                            onClick={() => handleStatusChange(r.id, 'IN_PROGRESS')}
                          >
                            Start Work
                          </button>
                        )}
                        {r.status === 'IN_PROGRESS' && (
                          <button 
                            className="btn btn-success btn-sm" 
                            style={{ background: 'var(--color-success)', color: 'white' }}
                            onClick={() => handleStatusChange(r.id, 'RESOLVED')}
                          >
                            Resolve
                          </button>
                        )}
                        {r.status === 'RESOLVED' && (
                          <span style={{ color: 'var(--color-text-3)', fontSize: '0.8rem' }}>Resolved</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty-state" style={{ padding: '40px' }}>
              <Wrench size={32} style={{ opacity: 0.2, marginBottom: '12px' }} />
              <p>No maintenance reports found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
