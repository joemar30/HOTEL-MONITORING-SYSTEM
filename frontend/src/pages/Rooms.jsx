// Rooms Page — Browse & filter all rooms
import { useEffect, useState, useCallback } from 'react';
import { roomsAPI } from '../api/api';
import RoomCard from '../components/RoomCard';
import { Search, Hotel } from 'lucide-react';
import './Rooms.css';

const ROOM_TYPES = ['ALL', 'STANDARD', 'DELUXE', 'SUITE', 'FAMILY', 'PRESIDENTIAL'];

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: 'ALL', minPrice: '', maxPrice: '', capacity: '',
    checkIn: '', checkOut: '', available: '',
  });

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.type !== 'ALL') params.type = filters.type;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.capacity) params.capacity = filters.capacity;
      if (filters.checkIn) params.checkIn = filters.checkIn;
      if (filters.checkOut) params.checkOut = filters.checkOut;
      if (filters.available) params.available = filters.available;

      const res = await roomsAPI.getAll(params);
      setRooms(res.data.rooms);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    
    // Prevent malformed dates (e.g. 5-digit years from typing) from crashing the backend
    if (name === 'checkIn' || name === 'checkOut') {
      const year = value.split('-')[0];
      if (year && year.length > 4) return; // Ignore years like 20024
    }
    
    setFilters((p) => ({ ...p, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({ type: 'ALL', minPrice: '', maxPrice: '', capacity: '', checkIn: '', checkOut: '', available: '' });
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="rooms-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <h1>Our <span className="gold-text">Rooms</span></h1>
          <div className="gold-line" style={{ margin: '12px auto 16px' }} />
          <p>Discover {rooms.length} available accommodations tailored to your needs</p>
        </div>

        {/* Filter Panel */}
        <div className="filter-panel">
          <div className="filter-header">
            <span className="filter-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Search size={18} color="var(--color-gold)" /> Filter Rooms
            </span>
            <button className="btn btn-secondary btn-sm" onClick={resetFilters}>Reset All</button>
          </div>

          <div className="filter-grid">
            {/* Type Tabs */}
            <div className="filter-group full-width">
              <label className="form-label">Room Type</label>
              <div className="type-tabs">
                {ROOM_TYPES.map((t) => (
                  <button
                    key={t}
                    className={`type-tab ${filters.type === t ? 'active' : ''}`}
                    onClick={() => setFilters((p) => ({ ...p, type: t }))}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label className="form-label">Min Price (₱/night)</label>
              <input type="number" name="minPrice" className="form-input"
                placeholder="0" value={filters.minPrice} onChange={handleFilterChange} min="0" />
            </div>

            <div className="filter-group">
              <label className="form-label">Max Price (₱/night)</label>
              <input type="number" name="maxPrice" className="form-input"
                placeholder="1000" value={filters.maxPrice} onChange={handleFilterChange} min="0" />
            </div>

            {/* Capacity */}
            <div className="filter-group">
              <label className="form-label">Min Guests</label>
              <input type="number" name="capacity" className="form-input"
                placeholder="1" value={filters.capacity} onChange={handleFilterChange} min="1" max="10" />
            </div>

            {/* Availability */}
            <div className="filter-group">
              <label className="form-label">Availability</label>
              <select name="available" className="form-select" value={filters.available} onChange={handleFilterChange}>
                <option value="">All Rooms</option>
                <option value="true">Available Only</option>
                <option value="false">Unavailable Only</option>
              </select>
            </div>

            {/* Date Range */}
            <div className="filter-group">
              <label className="form-label">Check-In Date</label>
              <input type="date" name="checkIn" className="form-input"
                value={filters.checkIn} onChange={handleFilterChange} min={today} />
            </div>

            <div className="filter-group">
              <label className="form-label">Check-Out Date</label>
              <input type="date" name="checkOut" className="form-input"
                value={filters.checkOut} onChange={handleFilterChange} min={filters.checkIn || today} />
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : rooms.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Hotel size={48} /></div>
            <h3>No rooms found</h3>
            <p>Try adjusting your filters or check back later.</p>
            <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={resetFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="rooms-results-grid fade-in">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
