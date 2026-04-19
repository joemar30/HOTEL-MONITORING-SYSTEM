import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { roomsAPI, reservationsAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { User, Bell, ArrowLeft, Info, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import './Booking.css';

export default function Booking() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    checkIn: '', checkOut: '', guestCount: 1, specialRequest: '',
  });
  const [errors, setErrors] = useState({});
  const [summary, setSummary] = useState(null);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    roomsAPI.getById(roomId)
      .then((res) => setRoom(res.data.room))
      .catch(() => { toast.error('Room not found'); navigate('/rooms'); })
      .finally(() => setLoading(false));
  }, [roomId, navigate]);

  // Recalculate booking summary when dates change
  useEffect(() => {
    if (form.checkIn && form.checkOut && room) {
      const checkIn = new Date(form.checkIn);
      const checkOut = new Date(form.checkOut);
      if (checkOut > checkIn) {
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        setSummary({ nights, total: nights * room.pricePerNight });
      } else {
        setSummary(null);
      }
    } else {
      setSummary(null);
    }
  }, [form.checkIn, form.checkOut, room]);

  const validate = () => {
    const errs = {};
    if (!form.checkIn) errs.checkIn = 'Check-in date is required';
    if (!form.checkOut) errs.checkOut = 'Check-out date is required';
    else if (form.checkOut <= form.checkIn) errs.checkOut = 'Check-out must be after check-in';
    if (form.guestCount < 1) errs.guestCount = 'At least 1 guest required';
    if (room && form.guestCount > room.capacity) errs.guestCount = `Max capacity is ${room.capacity}`;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await reservationsAPI.create({
        roomId: parseInt(roomId),
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        guestCount: parseInt(form.guestCount),
        specialRequest: form.specialRequest || null,
      });
      toast.success('🎉 Reservation submitted! Awaiting admin approval.');
      navigate('/my-reservations');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!room) return null;

  return (
    <div className="booking-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={16} /> Back
        </button>

        <div className="booking-grid">
          {/* Left — Form */}
          <div className="booking-form-card">
            <h1 className="booking-title">Reserve Your Room</h1>
            <p className="booking-subtitle">Fill in your stay details below</p>

            {/* Guest Info */}
            <div className="guest-info-banner">
              <div className="guest-avatar">
                <User size={20} />
              </div>
              <div>
                <div className="guest-name">{user?.name}</div>
                <div className="guest-email">{user?.email}</div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="booking-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Check-In Date *</label>
                  <input type="date" name="checkIn" id="book-checkin"
                    className={`form-input ${errors.checkIn ? 'input-error' : ''}`}
                    value={form.checkIn} onChange={handleChange} min={today} />
                  {errors.checkIn && <span className="form-error">{errors.checkIn}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Check-Out Date *</label>
                  <input type="date" name="checkOut" id="book-checkout"
                    className={`form-input ${errors.checkOut ? 'input-error' : ''}`}
                    value={form.checkOut} onChange={handleChange} min={form.checkIn || today} />
                  {errors.checkOut && <span className="form-error">{errors.checkOut}</span>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Number of Guests * (max {room.capacity})</label>
                <input type="number" name="guestCount" id="book-guests"
                  className={`form-input ${errors.guestCount ? 'input-error' : ''}`}
                  value={form.guestCount} onChange={handleChange} min={1} max={room.capacity} />
                {errors.guestCount && <span className="form-error">{errors.guestCount}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Special Request (optional)</label>
                <textarea name="specialRequest" id="book-request"
                  className="form-textarea"
                  placeholder="E.g., early check-in, anniversary setup, dietary needs..."
                  value={form.specialRequest} onChange={handleChange} rows={3} />
              </div>

              <button type="submit" id="book-submit" className="btn btn-primary btn-lg booking-submit" disabled={submitting} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {submitting ? <><span className="btn-spinner" /> Processing...</> : <><Bell size={20} /> Confirm Reservation</>}
              </button>
            </form>
          </div>

          {/* Right — Summary */}
          <div className="booking-summary">
            <div className="summary-room-card">
              <div className="summary-room-visual" style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.2), rgba(212,175,55,0.05))' }}>
                <span className="summary-room-num">#{room.roomNumber}</span>
              </div>
              <div className="summary-room-info">
                <h3>{room.type.charAt(0) + room.type.slice(1).toLowerCase()} Room</h3>
                <p className="summary-room-floor">Floor {room.floor} · Room {room.roomNumber}</p>
                <p className="summary-room-desc">{room.description}</p>
                <div className="summary-amenities">
                  {room.amenities?.split(',').slice(0, 4).map((a) => (
                    <span key={a} className="amenity-tag">{a.trim()}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Price Summary */}
            <div className="price-summary">
              <h3 className="price-summary-title">Price Summary</h3>
              <div className="price-row">
                <span>₱{room.pricePerNight?.toFixed(2)} × {summary?.nights || '?'} nights</span>
                <span>{summary ? `₱${summary.total.toFixed(2)}` : '—'}</span>
              </div>
              <div className="price-divider" />
              <div className="price-row total">
                <span>Total</span>
                <span className="total-amount">{summary ? `₱${summary.total.toFixed(2)}` : '—'}</span>
              </div>
              <p className="price-note" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Info size={14} /> Reservation is PENDING until approved by admin.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
