import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';

export default function FloatingCartBar() {
  const { totalItems, subtotal } = useCart();

  if (totalItems === 0) return null;

  return (
    <div style={{
      position: 'fixed', bottom: 18, left: '50%', transform: 'translateX(-50%)',
      zIndex: 'var(--z-sticky)', width: 'calc(100% - 32px)', maxWidth: 560,
      background: 'var(--color-secondary)', color: '#fff',
      borderRadius: 'var(--radius-full)', padding: '10px 14px 10px 22px',
      boxShadow: '0 12px 32px rgba(0,0,0,0.28)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
      border: '1px solid rgba(255,255,255,0.14)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <ShoppingBag size={18} color="var(--color-primary-light)" />
        <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
          {totalItems} {totalItems === 1 ? 'item' : 'items'} • {formatINR(subtotal)}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <Link to="/cart" className="btn btn-ghost btn-sm" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.25)', borderRadius: 'var(--radius-full)' }}>
          Cart
        </Link>
        <Link to="/checkout" className="btn btn-primary btn-sm" style={{ borderRadius: 'var(--radius-full)' }}>
          Order Now <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
