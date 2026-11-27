import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Eye } from 'lucide-react';
import { orderAPI } from '../services/api';
import { formatINR } from '../utils/currency';
import Pagination from '../components/Pagination';

const statusBadge = (status) => {
  const map = {
    Pending: 'badge-warning',
    Accepted: 'badge-info',
    Preparing: 'badge-info',
    Ready: 'badge-primary',
    Delivered: 'badge-success',
    Rejected: 'badge-danger',
    Cancelled: 'badge-muted',
  };
  return map[status] || 'badge-muted';
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    orderAPI.getMyOrders({ page, limit: 10 })
      .then((r) => {
        setOrders(r.data.data || []);
        setPagination(r.data.pagination || { page: 1, pages: 1 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="container section-sm">
      <h1 style={{ marginBottom: 'var(--spacing-xl)' }}>My Orders</h1>

      {orders.length === 0 ? (
        <div className="empty-state">
          <ShoppingBag size={48} />
          <h3>No orders yet</h3>
          <p style={{ marginBottom: 16 }}>Explore our menu and place your first order.</p>
          <Link to="/menu" className="btn btn-primary">Explore Menu</Link>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>WhatsApp</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>#{o._id.slice(-8)}</td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>{o.totalQuantity}</td>
                    <td><strong>{formatINR(o.total)}</strong></td>
                    <td><span className={`badge ${statusBadge(o.orderStatus)}`}>{o.orderStatus}</span></td>
                    <td><span className="badge badge-muted">{o.whatsappHandoffStatus}</span></td>
                    <td>
                      <Link to={`/orders/${o._id}`} className="btn btn-ghost btn-sm">
                        <Eye size={14} /> View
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
