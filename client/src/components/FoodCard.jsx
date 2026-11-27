import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Star, UtensilsCrossed, Plus, Minus, Zap } from 'lucide-react';
import { getImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';

export default function FoodCard({ item, onAddToCart }) {
  const navigate = useNavigate();
  const { items, updateQuantity } = useCart();
  const imgUrl = getImageUrl(item.image);
  const cartItem = items.find((i) => i._id === item._id);
  const qtyInCart = cartItem?.quantity || 0;

  const handleOrderNow = () => {
    if (!item.isAvailable) return;
    if (qtyInCart === 0) onAddToCart(item);
    navigate('/checkout');
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Link to={`/menu/${item._id}`} style={{ position: 'relative', display: 'block', height: 210, overflow: 'hidden', background: 'var(--color-surface-hover)' }}>
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={item.name}
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.35s ease' }}
          />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            background: 'linear-gradient(135deg, var(--color-secondary) 0%, var(--color-primary-dark) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.75)'
          }}>
            <UtensilsCrossed size={40} />
          </div>
        )}

        {/* Veg / Non-Veg Indian Standard Indicator */}
        <span
          title={item.isVeg !== false ? 'Vegetarian' : 'Non-Vegetarian'}
          style={{
            position: 'absolute', top: 12, right: 12,
            width: 22, height: 22, borderRadius: 4,
            background: '#fff', border: `2px solid ${item.isVeg !== false ? '#16a34a' : '#dc2626'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.isVeg !== false ? '#16a34a' : '#dc2626' }} />
        </span>

        {item.isFeatured && (
          <span className="badge" style={{ position: 'absolute', top: 12, left: 12, background: 'var(--color-primary)', color: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.25)' }}>
            <Star size={11} fill="#fff" /> Bestseller
          </span>
        )}
        {!item.isAvailable && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <span className="badge badge-danger" style={{ fontSize: 'var(--text-sm)' }}>Currently Unavailable</span>
          </div>
        )}
      </Link>

      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 'var(--spacing-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div>
            {item.category?.name && (
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {item.category.name}
              </span>
            )}
            <Link to={`/menu/${item._id}`} style={{ color: 'var(--color-text)' }}>
              <h3 style={{ fontSize: 'var(--text-lg)', marginTop: 2 }}>{item.name}</h3>
            </Link>
          </div>
          <span style={{ fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>
            {formatINR(item.price)}
          </span>
        </div>

        <p style={{
          fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)',
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1
        }}>
          {item.description || 'Crafted fresh with authentic Indian spices.'}
        </p>

        <div style={{ display: 'flex', gap: 8, marginTop: 'var(--spacing-sm)' }}>
          {qtyInCart > 0 ? (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: 1,
              border: '1.5px solid var(--color-primary)', borderRadius: 'var(--radius-sm)',
              background: 'rgba(200,151,58,0.08)'
            }}>
              <button className="btn btn-ghost btn-sm" style={{ border: 'none', color: 'var(--color-primary)' }} onClick={() => updateQuantity(item._id, qtyInCart - 1)} aria-label="Decrease quantity">
                <Minus size={14} />
              </button>
              <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{qtyInCart}</span>
              <button className="btn btn-ghost btn-sm" style={{ border: 'none', color: 'var(--color-primary)' }} onClick={() => updateQuantity(item._id, qtyInCart + 1)} aria-label="Increase quantity">
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <button
              className="btn btn-outline btn-sm"
              style={{ flex: 1 }}
              disabled={!item.isAvailable}
              onClick={() => onAddToCart(item)}
            >
              <ShoppingBag size={14} />
              {item.isAvailable ? 'Add to Cart' : 'Unavailable'}
            </button>
          )}

          <button
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            disabled={!item.isAvailable}
            onClick={handleOrderNow}
          >
            <Zap size={14} /> Order Now
          </button>
        </div>
      </div>
    </div>
  );
}
