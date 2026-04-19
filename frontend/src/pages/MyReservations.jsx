import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reservationsAPI, paymentsAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Clock, CheckCircle, XCircle, Flag, Key, User, DollarSign, FileText, Calendar, CreditCard } from 'lucide-react';
import './MyReservations.css';

const statusConfig = {
  PENDING:    { label: 'Pending',    cls: 'badge-pending',    icon: <Clock size={14} /> },
  APPROVED:   { label: 'Approved',   cls: 'badge-approved',   icon: <CheckCircle size={14} /> },
  CANCELLED:  { label: 'Cancelled',  cls: 'badge-cancelled',  icon: <XCircle size={14} /> },
  COMPLETED:  { label: 'Completed',  cls: 'badge-completed',  icon: <Flag size={14} /> },
  CHECKED_IN: { label: 'Checked In', cls: 'badge-checked_in', icon: <Key size={14} /> },
};

export default function MyReservations() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [filter, setFilter] = useState('ALL');
  
  // Payment Modal State
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedRes, setSelectedRes] = useState(null);
  const [payForm, setPayForm] = useState({ method: 'CASH', reference: '' });
  const [paying, setPaying] = useState(false);

  const fetchReservations = async () => {
    try {
      const res = await reservationsAPI.getMy();
      setReservations(res.data.reservations);
    } catch {
      toast.error('Failed to load reservations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReservations(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    setCancellingId(id);
    try {
      await reservationsAPI.cancel(id);
      toast.success('Reservation cancelled.');
      fetchReservations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel reservation.');
    } finally {
      setCancellingId(null);
    }
  };

  const openPayModal = (res) => {
    setSelectedRes(res);
    setPayForm({ method: 'CASH', reference: '' });
    setShowPayModal(true);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!payForm.reference) return toast.error('Reference # is required for verification.');
    
    setPaying(true);
    try {
      await paymentsAPI.process(selectedRes.id, {
        amount: selectedRes.totalAmount,
        method: payForm.method,
        reference: payForm.reference,
        status: 'PAID'
      });
      toast.success('Payment submitted successfully!');
      setShowPayModal(false);
      fetchReservations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed.');
    } finally {
      setPaying(false);
    }
  };

  const filtered = filter === 'ALL' ? reservations : reservations.filter((r) => r.status === filter);

  const nights = (r) => Math.ceil((new Date(r.checkOut) - new Date(r.checkIn)) / (1000 * 60 * 60 * 24));

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="my-res-page">
      <div className="container">
        {/* Header */}
        <div className="my-res-header">
          <div>
            <h1 className="section-title">My <span className="gold-text">Reservations</span></h1>
            <div className="gold-line" />
            <p className="section-subtitle">Manage your booking history, {user?.name}</p>
          </div>
          <Link to="/rooms" className="btn btn-primary">+ New Booking</Link>
        </div>

        {/* Filter Tabs */}
        <div className="res-filter-tabs">
          {['ALL', 'PENDING', 'APPROVED', 'CANCELLED', 'COMPLETED', 'CHECKED_IN'].map((s) => (
            <button
              key={s}
              className={`res-tab ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}
            >
              {s === 'ALL' ? `All (${reservations.length})` : <span className="tab-icon-wrapper">{statusConfig[s]?.icon} {statusConfig[s]?.label}</span>}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Calendar size={48} /></div>
            <h3>{filter === 'ALL' ? 'No reservations yet' : `No ${filter.toLowerCase()} reservations`}</h3>
            <p>Browse our rooms and make your first booking.</p>
            <Link to="/rooms" className="btn btn-primary" style={{ marginTop: '16px' }}>Browse Rooms</Link>
          </div>
        ) : (
          <div className="reservations-list fade-in">
            {filtered.map((res) => {
              const cfg = statusConfig[res.status] || statusConfig.PENDING;
              const n = nights(res);
              const canCancel = ['PENDING', 'APPROVED'].includes(res.status);
              const isPaid = res.payments?.length > 0;
              const canPay = ['APPROVED', 'CHECKED_IN'].includes(res.status) && !isPaid;

              return (
                <div key={res.id} className="res-card">
                  {/* Room Visual */}
                  <div className="res-card-visual">
                    <span className="res-room-num">#{res.room?.roomNumber}</span>
                    <span className="res-room-type">{res.room?.type}</span>
                  </div>

                  {/* Info */}
                  <div className="res-card-info">
                    <div className="res-card-top">
                      <div>
                        <h3 className="res-room-name">
                          {res.room?.type.charAt(0) + res.room?.type.slice(1).toLowerCase()} Room &nbsp;
                          <span className="res-room-num-small">#{res.room?.roomNumber}</span>
                        </h3>
                        <p className="res-booked-at">
                          Booked on {new Date(res.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {isPaid && <span className="badge badge-approved" style={{ color: 'var(--color-success)' }}><CheckCircle size={12} /> PAID</span>}
                        <span className={`badge ${cfg.cls}`}>{cfg.icon} {cfg.label}</span>
                      </div>
                    </div>

                    <div className="res-dates">
                      <div className="res-date-block">
                        <span className="res-date-label">Check-In</span>
                        <span className="res-date-val">{new Date(res.checkIn).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                      <div className="res-nights">{n} night{n !== 1 ? 's' : ''}</div>
                      <div className="res-date-block">
                        <span className="res-date-label">Check-Out</span>
                        <span className="res-date-val">{new Date(res.checkOut).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                    </div>

                    <div className="res-card-footer">
                      <div className="res-meta">
                        <span><User size={14} /> {res.guestCount} guest{res.guestCount !== 1 ? 's' : ''}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><strong className="gold-text">₱{res.totalAmount?.toFixed(2)}</strong></span>
                        {res.specialRequest && <span title={res.specialRequest}><FileText size={14} /> Request</span>}
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {canPay && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => openPayModal(res)}
                            style={{ background: 'var(--color-success)', color: 'white', border: 'none' }}
                          >
                            <CreditCard size={14} /> Pay Now
                          </button>
                        )}
                        {canCancel && (
                          <button
                            id={`cancel-res-${res.id}`}
                            className="btn btn-danger btn-sm"
                            onClick={() => handleCancel(res.id)}
                            disabled={cancellingId === res.id}
                          >
                            {cancellingId === res.id ? 'Cancelling...' : 'Cancel'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Payment Modal */}
        {showPayModal && selectedRes && (
          <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowPayModal(false)}>
            <div className="modal-card" style={{ maxWidth: '450px' }}>
              <div className="modal-header">
                <h2 className="modal-title">Payment for Room #{selectedRes.room?.roomNumber}</h2>
                <button className="modal-close" onClick={() => setShowPayModal(false)}>✕</button>
              </div>
              
              <div className="payment-summary-box" style={{ background: 'var(--color-bg-3)', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--color-text-2)' }}>Total Amount Due:</span>
                  <strong className="gold-text" style={{ fontSize: '1.2rem' }}>₱{selectedRes.totalAmount?.toFixed(2)}</strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-3)' }}>
                  For reservation #{selectedRes.id} ({selectedRes.room?.type})
                </div>
              </div>

              <form onSubmit={handlePayment}>
                <div className="form-group">
                  <label className="form-label">Payment Method</label>
                  <select 
                    className="form-select"
                    value={payForm.method}
                    onChange={(e) => setPayForm(p => ({ ...p, method: e.target.value }))}
                  >
                    <option value="CASH">Cash at Counter</option>
                    <option value="CARD">Credit / Debit Card</option>
                    <option value="TRANSFER">Bank Transfer / G-Cash</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Reference Number / Proof of Payment</label>
                  <input 
                    className="form-input"
                    placeholder="E.g. Transaction ID, Receipt #"
                    value={payForm.reference}
                    onChange={(e) => setPayForm(p => ({ ...p, reference: e.target.value }))}
                    required
                  />
                  <p style={{ fontSize: '0.72rem', color: 'var(--color-text-3)', marginTop: '6px' }}>
                    * Please provide a valid reference for admin verification.
                  </p>
                </div>

                <div className="modal-footer" style={{ marginTop: '32px' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowPayModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={paying}>
                    {paying ? 'Processing...' : 'Confirm Payment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
