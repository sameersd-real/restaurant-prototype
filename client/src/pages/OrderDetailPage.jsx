import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { orderAPI } from '../services/api';
import { formatINR } from '../utils/currency';

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getOrder(id)
      .then((r) => setOrder(r.data.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!order) {
    return (
      <div className="container empty-state">
        <h3>Order not found</h3>
        <Link to="/orders" className="btn btn-primary" style={{ marginTop: 16 }}>Back to Orders</Link>
      </div>
    );
  }

  return (
    <div className="container section-sm" style={{ maxWidth: 820 }}>
      <Link to="/orders" className="btn btn-ghost btn-sm" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <ArrowLeft size={16} /> Back to My Orders
      </Link>

      <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2>Order #{order._id}</h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="badge badge-primary">{order.orderStatus}</span>
            <span className="badge badge-muted">{order.whatsappHandoffStatus}</span>
          </div>
        </div>

        <div>
          <h4 style={{ marginBottom: 6 }}>Delivery Address</h4>
          <p style={{ color: 'var(--color-text-secondary)' }}>{order.deliveryAddress}</p>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th style={{ textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.orderItems.map((it, idx) => (
                <tr key={idx}>
                  <td>{it.name}</td>
                  <td>{formatINR(it.price)}</td>
                  <td>{it.quantity}</td>
                  <td style={{ textAlign: 'right' }}><strong>{formatINR(it.price * it.quantity)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: 'var(--text-xl)', fontWeight: 700 }}>
          <span>Grand Total: <span style={{ color: 'var(--color-primary)' }}>{formatINR(order.total)}</span></span>
        </div>
      </div>
    </div>
  );
}
