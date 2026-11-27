import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../services/api';
import { formatINR } from '../utils/currency';

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, totalItems, subtotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container empty-state">
        <ShoppingBag size={52} />
        <h3>Your cart is empty</h3>
        <p style={{ marginBottom: 'var(--spacing-lg)' }}>Explore our menu and add your favorite dishes.</p>
        <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
      </div>
    );
  }

  return (
    <div className="container section-sm">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xl)', flexWrap: 'wrap', gap: 12 }}>
        <h1>Shopping Cart ({totalItems})</h1>
        <button className="btn btn-ghost btn-sm" onClick={clearCart}>
          <Trash2 size={15} /> Clear Cart
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-xl)', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          {items.map((item) => (
            <div key={item._id} className="card card-body" style={{ display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center', flexWrap: 'wrap' }}>
              {item.image && (
                <img
                  src={getImageUrl(item.image)}
                  alt={item.name}
                  style={{ width: 72, height: 72, borderRadius: 'var(--radius-sm)', objectFit: 'cover', flexShrink: 0 }}
                />
              )}
              <div style={{ flex: 1, minWidth: 150 }}>
                <Link to={`/menu/${item._id}`} style={{ color: 'var(--color-text)', fontWeight: 600 }}>
                  {item.name}
                </Link>
                <div style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                  {formatINR(item.price)} each
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
                <button className="btn btn-ghost btn-sm" style={{ border: 'none' }} onClick={() => updateQuantity(item._id, item.quantity - 1)}>
                  <Minus size={14} />
                </button>
                <span style={{ padding: '0 12px', fontWeight: 600 }}>{item.quantity}</span>
                <button className="btn btn-ghost btn-sm" style={{ border: 'none' }} onClick={() => updateQuantity(item._id, item.quantity + 1)}>
                  <Plus size={14} />
                </button>
              </div>

              <div style={{ fontWeight: 700, minWidth: 72, textAlign: 'right' }}>
                {formatINR(item.price * item.quantity)}
              </div>

              <button className="icon-btn" onClick={() => removeItem(item._id)} aria-label="Remove item" style={{ color: 'var(--color-danger)' }}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          <h3>Order Summary</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
            <span>Total Items</span>
            <span>{totalItems}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
            <span>Subtotal</span>
            <span>{formatINR(subtotal)}</span>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xl)', fontWeight: 700 }}>
            <span>Total</span>
            <span style={{ color: 'var(--color-primary)' }}>{formatINR(subtotal)}</span>
          </div>

          {user ? (
            <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={() => navigate('/checkout')}>
              Proceed to Checkout <ArrowRight size={18} />
            </button>
          ) : (
            <Link to="/login" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              Sign In to Checkout <ArrowRight size={18} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
