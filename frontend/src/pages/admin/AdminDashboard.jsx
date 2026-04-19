import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reportsAPI } from '../../api/api';
import { Hotel, Calendar, CheckCircle, User, Activity, DollarSign } from 'lucide-react';
import './Admin.css';

const StatCard = ({ icon, label, value, sub, color = 'var(--color-gold)' }) => (
  <div className="stat-card">
    <div className="stat-card-icon" style={{ background: `${color}20`, color }}>{icon}</div>
    <div className="stat-card-body">
      <div className="stat-card-val">{value}</div>
      <div className="stat-card-label">{label}</div>
      {sub && <div className="stat-card-sub">{sub}</div>}
    </div>
  </div>
);

const statusConfig = {
  PENDING:    { cls: 'badge-pending',    label: 'Pending'    },
  APPROVED:   { cls: 'badge-approved',   label: 'Approved'   },
  CANCELLED:  { cls: 'badge-cancelled',  label: 'Cancelled'  },
  COMPLETED:  { cls: 'badge-completed',  label: 'Completed'  },
  CHECKED_IN: { cls: 'badge-checked_in', label: 'Checked In' },
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [summary, setSummary] = useState([]);
  const [occupancy, setOccupancy] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      reportsAPI.getDashboard(),
      reportsAPI.getBookingsSummary(),
      reportsAPI.getRoomOccupancy(),
      reportsAPI.getRecentActivity(),
    ]).then(([s, b, o, a]) => {
      setStats(s.data.stats);
      setSummary(b.data.summary);
      setOccupancy(o.data.occupancy);
      setActivity(a.data.activity);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="container">
        {/* Header */}
        <div className="admin-page-header">
          <div>
            <h1 className="section-title">Admin <span className="gold-text">Dashboard</span></h1>
            <div className="gold-line" />
            <p className="section-subtitle">Hotel performance overview and analytics</p>
          </div>
          <div className="admin-actions">
            <Link to="/admin/rooms" className="btn btn-secondary">Manage Rooms</Link>
            <Link to="/admin/reservations" className="btn btn-primary">View Reservations</Link>
          </div>
        </div>

        {/* Stat Cards */}
        {stats && (
          <div className="stats-grid">
            <StatCard icon={<Hotel size={24} />} label="Total Rooms" value={stats.totalRooms} sub={`${stats.availableRooms} available`} color="#d4af37" />
            <StatCard icon={<Calendar size={24} />} label="Total Reservations" value={stats.totalReservations} sub={`${stats.pendingReservations} pending`} color="#3b82f6" />
            <StatCard icon={<CheckCircle size={24} />} label="Approved Bookings" value={stats.approvedReservations} color="#22c55e" />
            <StatCard icon={<User size={24} />} label="Registered Users" value={stats.totalUsers} color="#8b5cf6" />
            <StatCard icon={<Activity size={24} />} label="Occupancy Rate" value={`${stats.occupancyRate}%`} sub={`${stats.occupiedRooms} occupied`} color="#f59e0b" />
            <StatCard icon={<span style={{ fontSize: '1.2rem', fontWeight: 800 }}>₱</span>} label="Total Revenue" value={`₱${stats.totalRevenue?.toFixed(2)}`} sub="Approved + Completed" color="#22c55e" />
          </div>
        )}

        {/* Charts Row */}
        <div className="admin-charts-row">
          {/* Room Occupancy by Type */}
          <div className="admin-chart-card">
            <h3 className="chart-title">Room Occupancy by Type</h3>
            <div className="occupancy-bars">
              {occupancy.map((o) => {
                const occupiedPct = o.total > 0 ? Math.round(((o.total - o.available) / o.total) * 100) : 0;
                return (
                  <div key={o.type} className="occ-row">
                    <span className="occ-label">{o.type}</span>
                    <div className="occ-bar-bg">
                      <div className="occ-bar-fill" style={{ width: `${occupiedPct}%` }} />
                    </div>
                    <span className="occ-pct">{occupiedPct}%</span>
                    <span className="occ-count">{o.total - o.available}/{o.total}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Bookings */}
          <div className="admin-chart-card">
            <h3 className="chart-title">Monthly Bookings Summary</h3>
            {summary.length === 0 ? (
              <div className="empty-state"><p>No data available yet.</p></div>
            ) : (
              <div className="monthly-table">
                <div className="monthly-header">
                  <span>Month</span><span>Bookings</span><span>Cancelled</span><span>Revenue</span>
                </div>
                {summary.map((s) => (
                  <div key={s.month} className="monthly-row">
                    <span className="month-name">{s.month}</span>
                    <span className="month-bookings">{s.bookings}</span>
                    <span className="month-cancelled" style={{ color: 'var(--color-error)' }}>{s.cancelled}</span>
                    <span className="month-revenue gold-text">₱{s.revenue.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="admin-chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Recent Reservations</h3>
            <Link to="/admin/reservations" className="btn btn-secondary btn-sm">View All →</Link>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>#ID</th>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>Check-In</th>
                  <th>Check-Out</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activity.map((r) => {
                  const cfg = statusConfig[r.status] || statusConfig.PENDING;
                  return (
                    <tr key={r.id}>
                      <td style={{ color: 'var(--color-text-3)' }}>#{r.id}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{r.user?.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-3)' }}>{r.user?.email}</div>
                      </td>
                      <td>
                        <span style={{ color: 'var(--color-gold)', fontWeight: 600 }}>#{r.room?.roomNumber}</span>
                        <span style={{ color: 'var(--color-text-3)', fontSize: '0.78rem' }}> {r.room?.type}</span>
                      </td>
                      <td>{new Date(r.checkIn).toLocaleDateString()}</td>
                      <td>{new Date(r.checkOut).toLocaleDateString()}</td>
                      <td style={{ fontWeight: 600 }}>₱{r.totalAmount?.toFixed(2)}</td>
                      <td><span className={`badge ${cfg.cls}`}>{cfg.label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
