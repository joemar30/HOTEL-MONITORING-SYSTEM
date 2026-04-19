import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { roomsAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Wifi, Tv, Wind, Coffee, Utensils, Waves, Dumbbell, Shield, Info, Users, Hotel, DoorOpen, Check, XCircle, CheckCircle, Lock, Bell } from 'lucide-react';
import './RoomDetail.css';

const amenityConfig = {
  'WiFi': <Wifi size={14} />,
  'TV': <Tv size={14} />,
  'Air Conditioning': <Wind size={14} />,
  'Mini Bar': <Coffee size={14} />,
  'Room Service': <Utensils size={14} />,
  'Swimming Pool': <Waves size={14} />,
  'Gym': <Dumbbell size={14} />,
  'Security': <Shield size={14} />,
  'Standard': <Check size={14} />
};

const typeColors = {
  STANDARD: '#3b82f6', DELUXE: '#8b5cf6', SUITE: '#d4af37',
  PRESIDENTIAL: '#ef4444', FAMILY: '#22c55e',
};

export default function RoomDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    roomsAPI.getById(id)
      .then((res) => setRoom(res.data.room))
      .catch(() => setError('Room not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (error) return (
    <div className="empty-state" style={{ paddingTop: '120px' }}>
      <div className="empty-state-icon">🚫</div>
      <h3>{error}</h3>
      <Link to="/rooms" className="btn btn-primary" style={{ marginTop: '16px' }}>Back to Rooms</Link>
    </div>
  );

  const amenities = room.amenities?.split(',') || [];
  const color = typeColors[room.type] || '#d4af37';
  const bookedDates = room.reservations || [];

  const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5000${url}`;
  };

  const imgUrl = getImageUrl(room.imageUrl);

  return (
    <div className="room-detail-page">
      <div className="container">
        {/* Back */}
        <button className="back-btn" onClick={() => navigate(-1)}>← Back to Rooms</button>

        <div className="room-detail-grid">
          {/* Left — Visual */}
          <div className="room-detail-visual" style={{ 
            background: room.imageUrl ? 'none' : `linear-gradient(135deg, ${color}30, ${color}08)`, 
            borderColor: `${color}30` 
          }}>
            {imgUrl && (
              <img src={imgUrl} alt={room.type} className="detail-room-img" />
            )}
            <div className="detail-overlay" />
            <div className="detail-visual-content">
              <div className="detail-type-badge" style={{ color, background: `${color}20`, border: `1px solid ${color}40` }}>
                {room.type}
              </div>
              <div className="detail-room-num">#{room.roomNumber}</div>
              <div className="detail-floor">Floor {room.floor}</div>
              <div className={`detail-avail ${room.isAvailable ? 'avail' : 'unavail'}`} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: 'auto' }}>
                {room.isAvailable ? <><CheckCircle size={14} /> Available</> : <><XCircle size={14} /> Unavailable</>}
              </div>
            </div>
          </div>

          {/* Right — Info */}
          <div className="room-detail-info">
            <h1 className="detail-title">
              {room.type.charAt(0) + room.type.slice(1).toLowerCase()} Room
              <span className="detail-num"> #{room.roomNumber}</span>
            </h1>
            <p className="detail-desc">{room.description}</p>

            <div className="detail-price-block">
              <span className="detail-price">₱{room.pricePerNight?.toFixed(2)}</span>
              <span className="detail-per">/ night</span>
            </div>

            <div className="detail-stats">
              <div className="detail-stat">
                <span className="ds-icon"><Users size={20} /></span>
                <span className="ds-val">{room.capacity}</span>
                <span className="ds-label">Max Guests</span>
              </div>
              <div className="detail-stat">
                <span className="ds-icon"><Hotel size={20} /></span>
                <span className="ds-val">{room.floor}</span>
                <span className="ds-label">Floor</span>
              </div>
              <div className="detail-stat">
                <span className="ds-icon"><DoorOpen size={20} /></span>
                <span className="ds-val">#{room.roomNumber}</span>
                <span className="ds-label">Room No.</span>
              </div>
            </div>

            {/* Amenities */}
            <div className="detail-section">
              <h3 className="detail-section-title">Amenities</h3>
              <div className="detail-amenities">
                {amenities.map((a) => {
                  const name = a.trim();
                  return (
                    <span key={name} className="detail-amenity">
                      {amenityConfig[name] || amenityConfig['Standard']} {name}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Upcoming Bookings */}
            {bookedDates.length > 0 && (
              <div className="detail-section">
                <h3 className="detail-section-title">Booked Dates</h3>
                <div className="booked-dates">
                  {bookedDates.slice(0, 4).map((r, i) => (
                    <span key={i} className="booked-date-tag">
                      {new Date(r.checkIn).toLocaleDateString()} — {new Date(r.checkOut).toLocaleDateString()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="detail-cta">
              {room.isAvailable ? (
                <Link
                  to={isAuthenticated ? `/book/${room.id}` : '/login'}
                  className="btn btn-primary btn-lg"
                  style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                >
                  {isAuthenticated ? <><Bell size={20} /> Reserve This Room</> : <><Lock size={20} /> Login to Book</>}
                </Link>
              ) : (
                <button className="btn btn-secondary btn-lg" disabled>Currently Unavailable</button>
              )}
              <Link to="/rooms" className="btn btn-secondary btn-lg">View More Rooms</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
