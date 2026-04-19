import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { 
  Home, Hotel, Calendar, LayoutDashboard, Key, History, 
  LogOut, CreditCard, Wrench, MessageSquare, ShieldCheck
} from 'lucide-react';
import './Sidebar.css';

export default function Sidebar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const isStaff = user?.role === 'STAFF';
  const hasManagementAccess = isAdmin || isStaff;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const NavItem = ({ to, icon, label }) => (
    <Link 
      to={to} 
      className={`sidebar-link ${isActive(to) ? 'active' : ''}`}
      onClick={() => setIsOpen(false)}
    >
      <span className="nav-icon">{icon}</span>
      <span className="nav-label">{label}</span>
    </Link>
  );

  return (
    <>
      <button 
        className={`sidebar-toggle ${isOpen ? 'open' : ''}`} 
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle Sidebar"
      >
        <span></span><span></span><span></span>
      </button>

      <div className={`sidebar-overlay ${isOpen ? 'show' : ''}`} onClick={() => setIsOpen(false)}></div>

      <nav className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="sidebar-brand">
            <div className="brand-logo">HMS</div>
            <div className="brand-info">
              <span className="brand-name">Hotel Monitoring</span>
              <span className="brand-subtitle">SYSTEM</span>
            </div>
          </Link>
        </div>

        <div className="sidebar-content">
          <div className="sidebar-menu">
            <p className="menu-title">Main Menu</p>
            <NavItem to="/" icon={<Home size={18} />} label="Home" />
            <NavItem to="/rooms" icon={<Hotel size={18} />} label="Rooms" />
            
            {isAuthenticated && !hasManagementAccess && (
              <>
                <p className="menu-title">Guest Portal</p>
                <NavItem to="/my-reservations" icon={<Calendar size={18} />} label="My Bookings" />
                <NavItem to="/maintenance/history" icon={<History size={18} />} label="Issue Tracking" />
                <NavItem to="/maintenance/report" icon={<MessageSquare size={18} />} label="Report Issue" />
              </>
            )}

            {hasManagementAccess && (
              <>
                <p className="menu-title">Management</p>
                <NavItem to="/admin" icon={<LayoutDashboard size={18} />} label="Dashboard" />
                <NavItem to="/admin/rooms" icon={<Key size={18} />} label="Manage Rooms" />
                <NavItem to="/admin/reservations" icon={<History size={18} />} label="Reservations" />
                <NavItem to="/admin/maintenance" icon={<Wrench size={18} />} label="Maintenance" />
                {isAdmin && <NavItem to="/admin/payments" icon={<CreditCard size={18} />} label="Payments" />}
              </>
            )}
          </div>
        </div>

        <div className="sidebar-footer">
          {isAuthenticated ? (
            <div className="sidebar-user">
              <div className="user-profile">
                <div className="user-avatar">
                  {user?.role === 'ADMIN' ? <ShieldCheck size={16} /> : user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="user-details">
                  <span className="user-name">{user?.name}</span>
                  <span className="user-role">{isAdmin ? 'Administrator' : isStaff ? 'Hotel Staff' : 'Guest'}</span>
                </div>
              </div>
              <button className="logout-btn" onClick={handleLogout} title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="sidebar-auth-btns">
              <Link to="/login" className="btn btn-secondary btn-sm full-width" onClick={() => setIsOpen(false)}>Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm full-width" onClick={() => setIsOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
