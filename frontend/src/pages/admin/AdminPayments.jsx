import { useEffect, useState } from 'react';
import { paymentsAPI } from '../../api/api';
import { CreditCard, CheckCircle, Clock, Search, Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import './Admin.css';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchPayments = async () => {
    try {
      const res = await paymentsAPI.getAll();
      setPayments(res.data.payments);
    } catch {
      toast.error('Failed to load payment logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPayments(); }, []);

  const filtered = payments.filter(p => 
    p.reservation?.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.reservation?.room?.roomNumber?.toLowerCase().includes(search.toLowerCase()) ||
    p.reference?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="admin-page fade-in">
      <div className="container">
        <div className="admin-page-header">
          <div>
            <h1 className="section-title">Payment <span className="gold-text">Tracking</span></h1>
            <div className="gold-line" />
            <p className="section-subtitle">Real-time financial monitoring and transaction logs</p>
          </div>
        </div>

        <div className="admin-toolbar">
          <input 
            className="form-input admin-search" 
            placeholder="Search by guest, room, or reference..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Date Paid</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.85rem' }}>
                    {p.reference || `#PAY-${p.id}`}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.reservation?.user?.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-text-3)' }}>{p.reservation?.user?.email}</div>
                  </td>
                  <td>
                    <span style={{ fontWeight: 700 }}>#{p.reservation?.room?.roomNumber}</span>
                  </td>
                  <td style={{ fontWeight: 700, fontSize: '1rem' }}>₱{p.amount.toFixed(2)}</td>
                  <td>
                    <span className="badge" style={{ background: 'var(--color-bg-3)', color: 'var(--color-text-2)' }}>
                      {p.method}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--color-text-2)' }}>
                    {p.paidAt ? new Date(p.paidAt).toLocaleString() : 'Pending'}
                  </td>
                  <td>
                    <span className={`badge ${p.status === 'PAID' ? 'badge-approved' : 'badge-pending'}`}>
                      {p.status === 'PAID' ? <CheckCircle size={12} /> : <Clock size={12} />} {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty-state" style={{ padding: '60px' }}>
              <CreditCard size={48} style={{ opacity: 0.1, marginBottom: '20px' }} />
              <p>No transactions found matching your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
