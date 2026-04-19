import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building, Users, DoorOpen, Bed, Sparkles, Crown, Trophy, CheckCircle, XCircle } from 'lucide-react';
import './RoomCard.css';

// Room type color map
const typeColors = {
  STANDARD: '#3b82f6',
  DELUXE: '#8b5cf6',
  SUITE: '#d4af37',
  PRESIDENTIAL: '#ef4444',
  FAMILY: '#22c55e',
};

// Room type icons
const typeIcons = {
  STANDARD: <Bed size={14} />,
  DELUXE: <Sparkles size={14} />,
  SUITE: <Crown size={14} />,
  PRESIDENTIAL: <Trophy size={14} />,
  FAMILY: <Users size={14} />,
};

export default function RoomCard({ room, showBookButton = true }) {
  const { isAuthenticated } = useAuth();
  const amenitiesList = room.amenities?.split(',') || [];
  const color = typeColors[room.type] || '#d4af37';
  const icon = typeIcons[room.type] || <Bed size={14} />;

  const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5000${url}`;
  };

  const imgUrl = getImageUrl(room.imageUrl);

  return (
    <div className="room-card">
      {/* Room Image / Placeholder */}
      <div className="room-card-image" style={{ 
        background: room.imageUrl ? 'none' : `linear-gradient(135deg, ${color}22, ${color}08)` 
      }}>
        {room.imageUrl && (
          <img src={imgUrl} alt={room.type} className="room-card-img-actual" />
        )}
        <div className="room-card-overlay" />
        <div className="room-type-badge" style={{ color, borderColor: `${color}44`, background: `${color}15` }}>
          {icon} {room.type}
        </div>
        <div className="room-number-display">
          <span className="room-floor">Floor {room.floor}</span>
          <span className="room-num">#{room.roomNumber}</span>
        </div>
        {/* Availability dot */}
        <div className={`availability-dot ${room.isAvailable ? 'available' : 'unavailable'}`} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          {room.isAvailable ? <><CheckCircle size={10} /> Available</> : <><XCircle size={10} /> Unavailable</>}
        </div>
      </div>

      {/* Card Body */}
      <div className="room-card-body">
        <div className="room-card-header">
          <div>
            <h3 className="room-card-title">{room.type.charAt(0) + room.type.slice(1).toLowerCase()} Room</h3>
            <p className="room-card-desc">{room.description || 'A comfortable and elegant room.'}</p>
          </div>
          <div className="room-price">
            <span className="price-amount">₱{room.pricePerNight?.toFixed(2)}</span>
            <span className="price-per">/night</span>
          </div>
        </div>

        {/* Info Row */}
        <div className="room-info-row">
          <span className="room-info-item">
            <span className="info-icon"><Users size={14} /></span>
            {room.capacity} guests
          </span>
          <span className="room-info-item">
            <span className="info-icon"><Building size={14} /></span>
            Floor {room.floor}
          </span>
          <span className="room-info-item">
            <span className="info-icon"><DoorOpen size={14} /></span>
            Room {room.roomNumber}
          </span>
        </div>

        {/* Amenities */}
        <div className="amenities-list">
          {amenitiesList.slice(0, 4).map((a) => (
            <span key={a} className="amenity-tag">{a.trim()}</span>
          ))}
          {amenitiesList.length > 4 && (
            <span className="amenity-tag more">+{amenitiesList.length - 4} more</span>
          )}
        </div>

        {/* Action */}
        {showBookButton && (
          <div className="room-card-footer">
            <Link to={`/rooms/${room.id}`} className="btn btn-secondary btn-sm">View Details</Link>
            {room.isAvailable ? (
              <Link
                to={isAuthenticated ? `/book/${room.id}` : '/login'}
                className="btn btn-primary btn-sm"
              >
                {isAuthenticated ? 'Book Now' : 'Login to Book'}
              </Link>
            ) : (
              <button className="btn btn-secondary btn-sm" disabled>Unavailable</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
