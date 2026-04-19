import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { maintenanceAPI, reservationsAPI } from '../api/api';
import { MessageSquare, Send, Hotel, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import './Rooms.css'; // borrowing form styles

export default function ReportIssue() {
  const navigate = useNavigate();
  const [activeBookings, setActiveBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ roomId: '', issue: '', priority: 'LOW' });

  useEffect(() => {
    // Only allow reporting for rooms they currently have booked
    reservationsAPI.getMy()
      .then(res => {
        const active = res.data.reservations.filter(r => ['APPROVED', 'CHECKED_IN'].includes(r.status));
        setActiveBookings(active);
        if (active.length > 0) setForm(p => ({ ...p, roomId: active[0].roomId }));
      })
      .catch(() => toast.error('Failed to load your bookings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.roomId || !form.issue) return toast.error('Please select a room and describe the issue');
    
    setSubmitting(true);
    try {
      await maintenanceAPI.create(form);
      toast.success('Your report has been submitted to staff.');
      navigate('/my-reservations');
    } catch {
      toast.error('Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="admin-page fade-in">
      <div className="container" style={{ maxWidth: '600px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ 
            width: '64px', height: '64px', background: 'var(--color-bg-3)', 
            borderRadius: '50%', display: 'flex', alignItems: 'center', 
            justifyContent: 'center', margin: '0 auto 20px', color: 'var(--color-gold)'
          }}>
            <MessageSquare size={32} />
          </div>
          <h1>Report an <span className="gold-text">Issue</span></h1>
          <p className="section-subtitle">Something not quite right? Let our staff know immediately.</p>
        </div>

        {activeBookings.length === 0 ? (
          <div className="card text-center" style={{ padding: '40px' }}>
            <AlertCircle size={40} style={{ color: 'var(--color-warning)', opacity: 0.5, marginBottom: '20px' }} />
            <h3>No Active Bookings</h3>
            <p className="text-muted">You can only report issues for rooms where you have an active reservation.</p>
            <button className="btn btn-primary" onClick={() => navigate('/rooms')} style={{ marginTop: '20px' }}>Browse Rooms</button>
          </div>
        ) : (
          <form className="card" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Select Your Room</label>
              <select 
                className="form-select" 
                value={form.roomId} 
                onChange={e => setForm(p => ({ ...p, roomId: e.target.value }))}
                required
              >
                {activeBookings.map(b => (
                  <option key={b.roomId} value={b.roomId}>Room #{b.room?.roomNumber} - {b.room?.type}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                {['LOW', 'MEDIUM', 'HIGH'].map(p => (
                  <button 
                    key={p} type="button" 
                    className={`btn ${form.priority === p ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                    onClick={() => setForm(f => ({ ...f, priority: p }))}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Describe the Issue</label>
              <textarea 
                className="form-textarea" 
                rows={5} 
                placeholder="E.g., AC not cooling, leaky faucet, missing towels..." 
                value={form.issue}
                onChange={e => setForm(p => ({ ...p, issue: e.target.value }))}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg full-width" disabled={submitting} style={{ marginTop: '20px' }}>
              {submitting ? 'Submitting...' : <><Send size={18} /> Submit Report</>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
