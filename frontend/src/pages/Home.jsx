// Home Page — Hero, Features, and Featured Rooms sections
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { roomsAPI } from '../api/api';
import RoomCard from '../components/RoomCard';
import { ShieldCheck, Calendar, Activity, Wrench, CreditCard, LayoutDashboard } from 'lucide-react';
import './Home.css';

export default function Home() {
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    roomsAPI.getAll({ available: true })
      .then((res) => setFeaturedRooms(res.data.rooms.slice(0, 3)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="home fade-in">
      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb orb-1" />
          <div className="hero-orb orb-2" />
          <div className="hero-orb orb-3" />
        </div>
        <div className="hero-content">
          <div className="hero-tag">✦ Strategic Hotel Management</div>
          <h1 className="hero-title">
            Hotel Monitoring<br />
            <span className="gold-text">SYSTEM</span>
          </h1>
          <p className="hero-subtitle">
            A comprehensive solution for real-time room tracking, reservation management, 
            and complete financial oversight. Experience the future of hotel operations.
          </p>
          <div className="hero-actions">
            <Link to="/rooms" className="btn btn-primary btn-lg">
              Explore Rooms →
            </Link>
            <Link to="/register" className="btn btn-secondary btn-lg">
              Management Portal
            </Link>
          </div>
          {/* Stats */}
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-num">Live</span>
              <span className="stat-label">Monitoring</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-num">24/7</span>
              <span className="stat-label">Maintenance</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-num">₱0</span>
              <span className="stat-label">Hidden Fees</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────── */}
      <section className="features">
        <div className="container">
          <div className="features-grid">
            {[
              { icon: <Activity size={28} />, title: 'Real-time Tracking', desc: 'Monitor available, occupied, and maintenance status rooms instantly.' },
              { icon: <CreditCard size={28} />, title: 'Payment Monitoring', desc: 'Track every transaction, pending balance, and generate financial reports.' },
              { icon: <Wrench size={28} />, title: 'Maintenance Control', desc: 'Directly report and resolve room issues through a centralized system.' },
              { icon: <ShieldCheck size={28} />, title: 'Secure Operations', desc: 'Multi-role authentication for Guests, Staff, and Administrators.' },
            ].map((f) => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon" style={{ color: 'var(--color-gold)' }}>{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Rooms ──────────────────────────────────────────── */}
      <section className="featured-rooms">
        <div className="container">
          <div className="section-header">
            <p className="section-pre">Elite Inventory</p>
            <h2 className="section-title">Premium <span className="gold-text">Accommodations</span></h2>
            <div className="gold-line" />
            <p className="section-subtitle">Manage and book our curated selection of high-yield rooms</p>
          </div>

          {loading ? (
            <div className="loading-screen" style={{ minHeight: '300px' }}>
              <div className="spinner" />
            </div>
          ) : (
            <div className="rooms-grid">
              {featuredRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}

          <div className="section-cta">
            <Link to="/rooms" className="btn btn-primary btn-lg">
              Browse Entire Inventory →
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────────────── */}
      <section className="cta-banner">
        <div className="container">
          <div className="cta-content">
            <h2>Optimize Your Hotel Operations</h2>
            <p>Join the next generation of professional hotel managers using HMS.</p>
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started Today
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="footer">
        <div className="container">
          <div className="footer-brand">
            <span className="gold-text">✦</span> Hotel Monitoring System
          </div>
          <p className="footer-copy">© 2026 HMS Professional Portfolio.</p>
        </div>
      </footer>
    </div>
  );
}
