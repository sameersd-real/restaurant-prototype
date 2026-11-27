import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { orderAPI } from '../../services/api';
import Pagination from '../../components/Pagination';

const STATUSES = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Delivered', 'Rejected', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const params = { page, limit: 15 };
    if (status) params.status = status;
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    orderAPI.adminGetOrders(params)
      .then((r) => {
        setOrders(r.data.data || []);
        setPagination(r.data.pagination || { page: 1, pages: 1 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, [page, status, dateFrom, dateTo]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await orderAPI.adminUpdateStatus(id, { status: newStatus });
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      <h1>Order Management</h1>

      <div className="card card-body" style={{ display: 'flex', gap: 'var(--spacing-md)', flexWrap: 'wrap', alignItems: 'end' }}>
        <div className="form-group" style={{ minWidth: 160 }}>
          <label className="form-label">Status</label>
          <select className="form-input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">From Date</label>
          <input type="date" className="form-input" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} />
        </div>
        <div className="form-group">
          <label className="form-label">To Date</label>
          <input type="date" className="form-input" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} />
        </div>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>#{o._id.slice(-8)}</td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div><strong>{o.user?.name}</strong></div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{o.user?.phone}</div>
                    </td>
                    <td>{o.totalQuantity}</td>
                    <td><strong>${Number(o.total).toFixed(2)}</strong></td>
                    <td>
                      <select
                        className="form-input"
                        style={{ padding: '4px 8px', fontSize: 'var(--text-xs)', width: 'auto' }}
                        value={o.orderStatus}
                        onChange={(e) => handleStatusChange(o._id, e.target.value)}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>
                      <Link to={`/admin/orders/${o._id}`} className="btn btn-ghost btn-sm">
                        <Eye size={14} /> Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={pagination.page} pages={pagination.pages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
