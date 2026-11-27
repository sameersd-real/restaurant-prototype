import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, CheckCircle, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import { formatINR } from '../utils/currency';

export default function CheckoutPage() {
  const { items, subtotal, totalItems, clearCart } = useCart();
  const { user } = useAuth();
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [whatsappUrl, setWhatsappUrl] = useState('');

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) return setError('Please provide a delivery address.');
    if (items.length === 0) return setError('Your cart is empty.');

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        items: items.map((i) => ({ menuItemId: i._id, quantity: i.quantity })),
        deliveryAddress: deliveryAddress.trim(),
      };
      const res = await orderAPI.createOrder(payload);
      const { data: order, whatsappNumber, restaurantName } = res.data;

      clearCart();
      setPlacedOrder(order);

      const cleanNumber = (whatsappNumber || '').replace(/\D/g, '');
      const itemLines = order.orderItems
        .map((it, idx) => `${idx + 1}. ${it.name} x ${it.quantity} — ₹${(it.price * it.quantity).toFixed(2)}`)
        .join('\n');

      const message = [
        'NEW FOOD ORDER',
        '',
        `Order ID: #${order._id}`,
        '',
        'Customer Details',
        `Name: ${user.name}`,
        `Phone: ${user.phone}`,
        `Delivery Address: ${order.deliveryAddress}`,
        '',
        'Order Items',
        itemLines,
        '',
        `Total Items: ${order.totalQuantity}`,
        `Grand Total: ₹${order.total.toFixed(2)}`,
        '',
        `Order placed through: ${restaurantName || 'The Royal Spice'} Website`,
      ].join('\n');

      if (cleanNumber) {
        const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
        setWhatsappUrl(url);
        try {
          await orderAPI.updateWhatsappStatus(order._id);
        } catch {}
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="container section-sm" style={{ maxWidth: 640 }}>
        <div className="card card-body" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)', alignItems: 'center' }}>
          <CheckCircle size={56} color="var(--color-success)" />
          <h2>Order Saved Successfully!</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Order <strong>#{placedOrder._id}</strong> has been recorded.
            {whatsappUrl
              ? ' WhatsApp has been opened with your prefilled order message — please tap Send in WhatsApp to notify the restaurant.'
              : ' Restaurant WhatsApp number is not configured yet, but your order is visible in the admin dashboard.'}
          </p>
          <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
            {whatsappUrl && (
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <MessageCircle size={18} /> Open WhatsApp Again
              </a>
            )}
            <Link to={`/orders/${placedOrder._id}`} className="btn btn-outline">
              View Order Details
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container empty-state">
        <h3>Your cart is empty</h3>
        <Link to="/menu" className="btn btn-primary" style={{ marginTop: 16 }}>Browse Menu</Link>
      </div>
    );
  }

  return (
    <div className="container section-sm">
      <h1 style={{ marginBottom: 'var(--spacing-xl)' }}>Checkout</h1>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: 'var(--spacing-lg)' }}>
          <AlertCircle size={18} /> <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          <h3>Customer & Delivery Details</h3>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-input" value={user?.name || ''} disabled />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input type="text" className="form-input" value={user?.phone || ''} disabled />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="deliveryAddress">Delivery Address</label>
            <textarea
              id="deliveryAddress"
              className="form-input"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Enter delivery address..."
            />
          </div>
          <div className="alert alert-info">
            No online payment required. After placing your order, WhatsApp will open with your order summary ready to send.
          </div>
        </div>

        <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          <h3>Order Summary ({totalItems} items)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {items.map((it) => (
              <div key={it._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                <span>{it.name} × {it.quantity}</span>
                <strong>{formatINR(it.price * it.quantity)}</strong>
              </div>
            ))}
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xl)', fontWeight: 700 }}>
            <span>Grand Total</span>
            <span style={{ color: 'var(--color-primary)' }}>{formatINR(subtotal)}</span>
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ width: '100%' }}>
            <MessageCircle size={18} />
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
