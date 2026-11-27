import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { orderAPI } from '../../services/api';

const STATUSES = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Delivered', 'Rejected', 'Cancelled'];

export default function AdminOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    orderAPI.getOrder(id)
      .then((r) => {
        const o = r.data.data;
        setOrder(o);
        setStatus(o.orderStatus);
        setAdminNotes(o.adminNotes || '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await orderAPI.adminUpdateStatus(id, { status, adminNotes });
      setOrder(res.data.data);
      alert('Order updated');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!order) return <div className="empty-state"><h3>Order not found</h3></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)', maxWidth: 860 }}>
      <Link to="/admin/orders" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeft size={16} /> Back to Orders
      </Link>

      <h1>Order #{order._id}</h1>

      <div className="grid-2">
        <div className="card card-body">
          <h3 style={{ marginBottom: 12 }}>Customer Info</h3>
          <p><strong>Name:</strong> {order.user?.name}</p>
          <p><strong>Phone:</strong> {order.user?.phone}</p>
          <p><strong>Delivery Address:</strong> {order.deliveryAddress}</p>
          <p><strong>WhatsApp Handoff:</strong> <span className="badge badge-muted">{order.whatsappHandoffStatus}</span></p>
        </div>

        <form onSubmit={handleSave} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Update Status</h3>
          <div className="form-group">
            <label className="form-label">Order Status</label>
            <select className="form-input" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Admin Notes</label>
            <input className="form-input" value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Internal notes..." />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={15} /> {saving ? 'Saving...' : 'Save Status'}
          </button>
        </form>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr><th>Item</th><th>Unit Price</th><th>Qty</th><th style={{ textAlign: 'right' }}>Subtotal</th></tr>
          </thead>
          <tbody>
            {order.orderItems.map((it, i) => (
              <tr key={i}>
                <td>{it.name}</td>
                <td>${Number(it.price).toFixed(2)}</td>
                <td>{it.quantity}</td>
                <td style={{ textAlign: 'right' }}><strong>${(it.price * it.quantity).toFixed(2)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
