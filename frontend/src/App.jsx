// App.jsx — root router and layout
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout
import Sidebar from './components/Sidebar';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Rooms from './pages/Rooms';
import RoomDetail from './pages/RoomDetail';

// Customer Pages
import Booking from './pages/Booking';
import MyReservations from './pages/MyReservations';
import ReportIssue from './pages/ReportIssue';
import MaintenanceHistory from './pages/MaintenanceHistory';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRooms from './pages/admin/AdminRooms';
import AdminReservations from './pages/admin/AdminReservations';
import AdminMaintenance from './pages/admin/AdminMaintenance';
import AdminPayments from './pages/admin/AdminPayments';

// Protected route wrapper
const ProtectedRoute = ({ children, adminOnly = false, staffOnly = false }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isStaff = user?.role === 'STAFF';

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner" />
      <p>Loading...</p>
    </div>
  );

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  // Admin only check
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  
  // Management (Admin/Staff) check
  if (staffOnly && !(isAdmin || isStaff)) return <Navigate to="/" replace />;

  return children;
};

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();
  return (
    <>
      <Sidebar />
      <div className="page-wrapper">
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/rooms/:id" element={<RoomDetail />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <Register />} />

          {/* Customer Protected */}
          <Route path="/book/:roomId" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
          <Route path="/my-reservations" element={<ProtectedRoute><MyReservations /></ProtectedRoute>} />
          <Route path="/maintenance/report" element={<ProtectedRoute><ReportIssue /></ProtectedRoute>} />
          <Route path="/maintenance/history" element={<ProtectedRoute><MaintenanceHistory /></ProtectedRoute>} />

          {/* Admin Protected */}
          <Route path="/admin" element={<ProtectedRoute staffOnly><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/rooms" element={<ProtectedRoute staffOnly><AdminRooms /></ProtectedRoute>} />
          <Route path="/admin/reservations" element={<ProtectedRoute staffOnly><AdminReservations /></ProtectedRoute>} />
          <Route path="/admin/maintenance" element={<ProtectedRoute staffOnly><AdminMaintenance /></ProtectedRoute>} />
          <Route path="/admin/payments" element={<ProtectedRoute adminOnly><AdminPayments /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#0d0d14',
              color: '#ffffff',
              border: '1px solid rgba(212,175,55,0.2)',
              borderRadius: '12px',
              fontFamily: 'Outfit, sans-serif',
            },
            success: { iconTheme: { primary: '#d4af37', secondary: '#0d0d14' } },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
