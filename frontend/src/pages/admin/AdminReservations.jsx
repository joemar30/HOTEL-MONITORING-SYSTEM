import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reservationsAPI } from '../../api/api';
import { Clock, CheckCircle, XCircle, Flag, Key, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import './Admin.css';

const STATUSES = ['ALL', 'PENDING', 'APPROVED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'];

const statusConfig = {
  PENDING:    { label: 'Pending',    cls: 'badge-pending',    icon: <Clock size={14} /> },
  APPROVED:   { label: 'Approved',   cls: 'badge-approved',   icon: <CheckCircle size={14} /> },
  CANCELLED:  { label: 'Cancelled',  cls: 'badge-cancelled',  icon: <XCircle size={14} /> },
  COMPLETED:  { label: 'Completed',  cls: 'badge-completed',  icon: <Flag size={14} /> },
  CHECKED_IN: { label: 'Checked In', cls: 'badge-checked_in', icon: <Key size={14} /> },
};

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedRes, setSelectedRes] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState('');

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      const res = await reservationsAPI.getAll(params);
      setReservations(res.data.reservations);
    } catch { toast.error('Failed to load reservations.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReservations(); }, [statusFilter]);

  const handleStatusUpdate = async (id, status) => {
    setUpdatingId(id);
    try {
      await reservationsAPI.updateStatus(id, status);
      toast.success(`Reservation ${status.toLowerCase()}!`);
      fetchReservations();
      setSelectedRes(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setUpdatingId(null);
    }
  };

  const nights = (r) => Math.ceil((new Date(r.checkOut) - new Date(r.checkIn)) / (1000 * 60 * 60 * 24));

  const filtered = reservations.filter((r) => {
    if (!search) return true;
    return (
      r.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
      r.room?.roomNumber?.includes(search) ||
      String(r.id).includes(search)
    );
  });

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="container">
        {/* Header */}
        <div className="admin-page-header">
          <div>
            <h1 className="section-title">Manage <span className="gold-text">Reservations</span></h1>
            <div className="gold-line" />
            <p className="section-subtitle">{reservations.length} reservation{reservations.length !== 1 ? 's' : ''} found</p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="admin-toolbar">
          <input
            className="form-input admin-search"
            placeholder="Search by guest name, email, room..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="res-filter-tabs" style={{ background: 'none', border: 'none', padding: 0 }}>
            {STATUSES.map((s) => (
              <button
                key={s}
                className={`res-tab ${statusFilter === s ? 'active' : ''}`}
                onClick={() => setStatusFilter(s)}
              >
                {s === 'ALL' ? 'All' : (statusConfig[s]?.label || s)}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Nights</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const cfg = statusConfig[r.status] || statusConfig.PENDING;
                const n = nights(r);
                return (
                  <tr key={r.id}>
                    <td style={{ color: 'var(--color-text-3)', fontSize: '0.82rem' }}>#{r.id}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{r.user?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-3)' }}>{r.user?.email}</div>
                      {r.user?.phone && <div style={{ fontSize: '0.72rem', color: 'var(--color-text-3)' }}>{r.user.phone}</div>}
                    </td>
                    <td>
                      <span style={{ color: 'var(--color-gold)', fontWeight: 700 }}>#{r.room?.roomNumber}</span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-3)' }}>{r.room?.type}</div>
                    </td>
                    <td style={{ fontSize: '0.88rem' }}>{new Date(r.checkIn).toLocaleDateString()}</td>
                    <td style={{ fontSize: '0.88rem' }}>{new Date(r.checkOut).toLocaleDateString()}</td>
                    <td style={{ textAlign: 'center', color: 'var(--color-text-2)' }}>{n}</td>
                    <td style={{ fontWeight: 700 }}>
                      ₱{r.totalAmount?.toFixed(2)}
                      {r.payments?.length > 0 && <div style={{ color: 'var(--color-success)', fontSize: '0.7rem' }}>● PAID</div>}
                    </td>
                    <td>
                      <span className={`badge ${cfg.cls}`} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        {cfg.icon} {cfg.label}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {/* Quick action buttons */}
                        {r.status === 'PENDING' && (
                          <>
                            <button
                              id={`approve-res-${r.id}`}
                              className="btn btn-success btn-sm"
                              onClick={() => handleStatusUpdate(r.id, 'APPROVED')}
                              disabled={updatingId === r.id}
                              style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                            ><Check size={14} /> Approve</button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleStatusUpdate(r.id, 'CANCELLED')}
                              disabled={updatingId === r.id}
                              style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                            ><X size={14} /> Cancel</button>
                          </>
                        )}
                        {r.status === 'APPROVED' && (
                          <>
                            <button
                              className="btn btn-success btn-sm"
                              style={{ background: 'rgba(59,130,246,0.15)', color: 'var(--color-info)', borderColor: 'rgba(59,130,246,0.3)' }}
                              onClick={() => handleStatusUpdate(r.id, 'CHECKED_IN')}
                              disabled={updatingId === r.id}
                            >Check In</button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleStatusUpdate(r.id, 'CANCELLED')}
                              disabled={updatingId === r.id}
                            >Cancel</button>
                          </>
                        )}
                        {r.status === 'CHECKED_IN' && (
                          <button
                            className="btn btn-success btn-sm"
                            style={{ background: 'rgba(139,92,246,0.15)', color: 'var(--color-completed)', borderColor: 'rgba(139,92,246,0.3)' }}
                            onClick={() => handleStatusUpdate(r.id, 'COMPLETED')}
                            disabled={updatingId === r.id}
                          >Complete</button>
                        )}
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedRes(r)}
                        >Details</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty-state" style={{ padding: '40px' }}>
              <div className="empty-state-icon">📋</div>
              <h3>No reservations found</h3>
              <p>Try a different filter or search term.</p>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRes && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelectedRes(null)}>
          <div className="modal-card">
            <div className="modal-header">
              <h2 className="modal-title">Reservation #{selectedRes.id}</h2>
              <button className="modal-close" onClick={() => setSelectedRes(null)}>✕</button>
            </div>

            <div className="res-detail-grid">
              <div className="res-detail-row"><span>Guest</span><strong>{selectedRes.user?.name}</strong></div>
              <div className="res-detail-row"><span>Email</span><strong>{selectedRes.user?.email}</strong></div>
              <div className="res-detail-row"><span>Phone</span><strong>{selectedRes.user?.phone || '—'}</strong></div>
              <div className="res-detail-row"><span>Room</span><strong>#{selectedRes.room?.roomNumber} ({selectedRes.room?.type})</strong></div>
              <div className="res-detail-row"><span>Check-In</span><strong>{new Date(selectedRes.checkIn).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong></div>
              <div className="res-detail-row"><span>Check-Out</span><strong>{new Date(selectedRes.checkOut).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong></div>
              <div className="res-detail-row"><span>Nights</span><strong>{nights(selectedRes)}</strong></div>
              <div className="res-detail-row"><span>Guests</span><strong>{selectedRes.guestCount}</strong></div>
              <div className="res-detail-row"><span>Total</span><strong className="gold-text">₱{selectedRes.totalAmount?.toFixed(2)}</strong></div>
              <div className="res-detail-row"><span>Status</span>
                <span className={`badge ${statusConfig[selectedRes.status]?.cls}`}>{statusConfig[selectedRes.status]?.label}</span>
              </div>
              {selectedRes.specialRequest && (
                <div className="res-detail-row"><span>Request</span><strong>{selectedRes.specialRequest}</strong></div>
              )}
              <div className="res-detail-row"><span>Booked At</span><strong>{new Date(selectedRes.createdAt).toLocaleString()}</strong></div>
              
              {selectedRes.payments?.length > 0 && (
                <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3)', background: 'var(--color-bg-3)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--color-success)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-3)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Payment Info</div>
                  {selectedRes.payments.map((p, i) => (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Reference:</span> <strong>{p.reference}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Method:</span> <strong>{p.method}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Paid At:</span> <strong>{p.paidAt ? new Date(p.paidAt).toLocaleString() : 'Pending'}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Status Control */}
            <div style={{ marginTop: 'var(--space-5)' }}>
              <label className="form-label">Update Status</label>
              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                {['PENDING','APPROVED','CHECKED_IN','COMPLETED','CANCELLED'].map((s) => (
                  <button
                    key={s}
                    className={`btn btn-sm ${selectedRes.status === s ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => handleStatusUpdate(selectedRes.id, s)}
                    disabled={updatingId === selectedRes.id}
                  >
                    {statusConfig[s]?.label || s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
