import { useEffect, useState, useRef } from 'react';
import { roomsAPI, uploadAPI } from '../../api/api';
import { 
  CheckCircle, XCircle, Plus, Edit2, Trash2, 
  Camera, Upload, Sparkles, Image as ImageIcon 
} from 'lucide-react';
import toast from 'react-hot-toast';
import './Admin.css';

const ROOM_TYPES = ['STANDARD', 'DELUXE', 'SUITE', 'PRESIDENTIAL', 'FAMILY'];

const AESTHETIC_PRESETS = {
  STANDARD: 'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?q=80&w=1200&auto=format&fit=crop',
  DELUXE: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=1200&auto=format&fit=crop',
  SUITE: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200&auto=format&fit=crop',
  PRESIDENTIAL: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?q=80&w=1200&auto=format&fit=crop',
  FAMILY: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=1200&auto=format&fit=crop',
};

const emptyForm = {
  roomNumber: '', type: 'STANDARD', description: '',
  pricePerNight: '', capacity: '', amenities: '',
  floor: '1', isAvailable: true, imageUrl: '',
};

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRoom, setEditRoom] = useState(null); 
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const fetchRooms = async () => {
    try {
      const res = await roomsAPI.getAll();
      setRooms(res.data.rooms);
    } catch { toast.error('Failed to load rooms'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRooms(); }, []);

  const openCreate = () => {
    setEditRoom(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (room) => {
    setEditRoom(room);
    setForm({
      roomNumber: room.roomNumber,
      type: room.type,
      description: room.description || '',
      pricePerNight: room.pricePerNight,
      capacity: room.capacity,
      amenities: room.amenities || '',
      floor: room.floor,
      isAvailable: room.isAvailable,
      imageUrl: room.imageUrl || '',
    });
    setShowModal(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('image', file);

    setUploading(true);
    try {
      const res = await uploadAPI.uploadImage(data);
      setForm(prev => ({ ...prev, imageUrl: res.data.imageUrl }));
      toast.success('Image uploaded successfully');
    } catch (err) {
      toast.error('Failed to upload image. Make sure the server supports file uploads.');
    } finally {
      setUploading(false);
    }
  };

  const handleAIByRoomType = () => {
    const preset = AESTHETIC_PRESETS[form.type] || AESTHETIC_PRESETS.STANDARD;
    setForm(prev => ({ ...prev, imageUrl: preset }));
    toast.success(`Generated aesthetic preview for ${form.type}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.roomNumber || !form.pricePerNight || !form.capacity) {
      toast.error('Room number, price, and capacity are required.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        pricePerNight: parseFloat(form.pricePerNight),
        capacity: parseInt(form.capacity),
        floor: parseInt(form.floor)
      };

      if (editRoom) {
        await roomsAPI.update(editRoom.id, payload);
        toast.success('Room updated successfully!');
      } else {
        await roomsAPI.create(payload);
        toast.success('Room created successfully!');
      }
      setShowModal(false);
      fetchRooms();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await roomsAPI.delete(id);
      toast.success('Room deleted.');
      fetchRooms();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete room.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const filtered = rooms.filter((r) =>
    r.roomNumber.includes(search) || r.type.toLowerCase().includes(search.toLowerCase())
  );

  const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5000${url}`;
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="container">
        {/* Header */}
        <div className="admin-page-header">
          <div>
            <h1 className="section-title">Manage <span className="gold-text">Rooms</span></h1>
            <div className="gold-line" />
            <p className="section-subtitle">{rooms.length} total rooms in inventory</p>
          </div>
          <button id="add-room-btn" className="btn btn-primary" onClick={openCreate} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={18} /> Add Room
          </button>
        </div>

        {/* Toolbar */}
        <div className="admin-toolbar">
          <input
            className="form-input admin-search"
            placeholder="Search by room number or type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="room-legend">
            <span className="avail-dot" style={{ color: 'var(--color-success)' }}>● {rooms.filter((r) => r.isAvailable).length} Available</span>
            <span className="avail-dot" style={{ color: 'var(--color-error)' }}>● {rooms.filter((r) => !r.isAvailable).length} Unavailable</span>
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Image</th><th>Room #</th><th>Type</th><th>Floor</th>
                <th>Price/Night</th><th>Capacity</th>
                <th>Availability</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((room) => (
                <tr key={room.id}>
                  <td>
                    <div className="admin-room-thumb" style={{ width: '60px', height: '40px', borderRadius: '4px', overflow: 'hidden', background: 'var(--color-bg-3)', border: '1px solid var(--color-border)' }}>
                      {room.imageUrl ? (
                        <img src={getImageUrl(room.imageUrl)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-3)' }}><ImageIcon size={14} /></div>
                      )}
                    </div>
                  </td>
                  <td>
                    <span style={{ fontWeight: 700, color: 'var(--color-gold)' }}>#{room.roomNumber}</span>
                  </td>
                  <td>
                    <span className="badge" style={{ background: 'var(--color-bg-3)', color: 'var(--color-text)', border: '1px solid var(--color-border)' }}>
                      {room.type}
                    </span>
                  </td>
                  <td style={{ color: 'var(--color-text-2)' }}>Floor {room.floor}</td>
                  <td style={{ fontWeight: 600 }}>₱{room.pricePerNight?.toFixed(2)}</td>
                  <td style={{ color: 'var(--color-text-2)' }}>{room.capacity} guests</td>
                  <td>
                    <span style={{ color: room.isAvailable ? 'var(--color-success)' : 'var(--color-error)', fontWeight: 600, fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      {room.isAvailable ? <><CheckCircle size={14} /> Available</> : <><XCircle size={14} /> Unavailable</>}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button id={`edit-room-${room.id}`} className="btn btn-secondary btn-sm" onClick={() => openEdit(room)} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Edit2 size={12} /> Edit
                      </button>
                      <button
                        id={`delete-room-${room.id}`}
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(room.id)}
                        disabled={deletingId === room.id}
                        style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Trash2 size={12} /> {deletingId === room.id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty-state" style={{ padding: '40px' }}>
              <p>No rooms found.</p>
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-card" style={{ maxWidth: '850px' }}>
            <div className="modal-header">
              <h2 className="modal-title">{editRoom ? 'Edit Room' : 'Add New Room'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '24px' }}>
              <div className="modal-form-left">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Room Number *</label>
                    <input name="roomNumber" className="form-input" value={form.roomNumber} onChange={handleChange} placeholder="e.g. 301" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Floor</label>
                    <input name="floor" type="number" className="form-input" value={form.floor} onChange={handleChange} min="1" />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Room Type *</label>
                    <select name="type" className="form-select" value={form.type} onChange={handleChange}>
                      {ROOM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Capacity (guests) *</label>
                    <input name="capacity" type="number" className="form-input" value={form.capacity} onChange={handleChange} min="1" max="20" required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Price Per Night (₱) *</label>
                  <input name="pricePerNight" type="number" step="0.01" className="form-input" value={form.pricePerNight} onChange={handleChange} min="0" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Amenities (comma-separated)</label>
                  <input name="amenities" className="form-input" value={form.amenities} onChange={handleChange} placeholder="WiFi, TV, Air Conditioning" />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea name="description" className="form-input" style={{ height: '80px', resize: 'none' }} value={form.description} onChange={handleChange} placeholder="Room description..." rows={3} />
                </div>
              </div>

              <div className="modal-form-right">
                <div className="form-group">
                  <label className="form-label">Room Visual (Aesthetic)</label>
                  <div className="admin-image-upload-zone" style={{ 
                    height: '200px', background: 'var(--color-bg-3)', borderRadius: '12px', 
                    border: '2px dashed var(--color-border)', overflow: 'hidden', position: 'relative'
                  }}>
                    {form.imageUrl ? (
                      <img src={getImageUrl(form.imageUrl)} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-3)', gap: '10px' }}>
                        <Camera size={40} />
                        <span style={{ fontSize: '0.85rem' }}>No image set</span>
                      </div>
                    )}
                    {uploading && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="spinner" /></div>}
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px' }}>
                    <input type="file" hidden ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileInputRef.current.click()} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <Upload size={14} /> Upload File
                    </button>
                    <button type="button" className="btn btn-gold btn-sm" onClick={handleAIByRoomType} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <Sparkles size={14} /> AI Aesthetic
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Image URL (External)</label>
                  <input name="imageUrl" className="form-input" value={form.imageUrl} onChange={handleChange} placeholder="https://unsplash.com/..." />
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '20px' }}>
                  <input type="checkbox" name="isAvailable" id="room-available" checked={form.isAvailable} onChange={handleChange} style={{ width: 'auto' }} />
                  <label htmlFor="room-available" className="form-label" style={{ margin: 0 }}>Room is Available for booking</label>
                </div>
              </div>

              <div className="modal-footer" style={{ gridColumn: 'span 2', marginTop: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : (editRoom ? 'Update Room' : 'Create Room')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
