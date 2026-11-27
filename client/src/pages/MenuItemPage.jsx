import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag, UtensilsCrossed, Zap } from 'lucide-react';
import { menuAPI, getImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';
import FoodCard from '../components/FoodCard';

export default function MenuItemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [item, setItem] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => {
    setLoading(true);
    setQty(1);
    menuAPI.getItem(id)
      .then((r) => {
        const data = r.data.data;
        setItem(data);
        if (data?.category?._id) {
          menuAPI.getItems({ category: data.category._id, limit: 4 })
            .then((rel) => setRelated((rel.data.data || []).filter((x) => x._id !== data._id).slice(0, 3)))
            .catch(() => {});
        }
      })
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = () => {
    if (!item || !item.isAvailable) return;
    addItem(item, qty);
    setToast(`Added ${qty} × "${item.name}" to cart`);
    setTimeout(() => setToast(''), 2500);
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!item) {
    return (
      <div className="container empty-state">
        <h3>Dish not found</h3>
        <Link to="/menu" className="btn btn-primary" style={{ marginTop: 16 }}>Back to Menu</Link>
      </div>
    );
  }

  const imgUrl = getImageUrl(item.image);

  return (
    <div className="container section-sm">
      {toast && (
        <div className="alert alert-success" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 'var(--z-toast)', boxShadow: 'var(--shadow-lg)' }}>
          {toast}
        </div>
      )}

      <Link to="/menu" className="btn btn-ghost btn-sm" style={{ marginBottom: 'var(--spacing-xl)' }}>
        <ArrowLeft size={16} /> Back to Menu
      </Link>

      <div className="grid-2" style={{ alignItems: 'center', marginBottom: 'var(--spacing-3xl)' }}>
        <div className="card" style={{ height: 380 }}>
          {imgUrl ? (
            <img src={imgUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{
              width: '100%', height: '100%',
              background: 'linear-gradient(135deg, var(--color-secondary), var(--color-primary-dark))',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.75)'
            }}>
              <UtensilsCrossed size={64} />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {item.category?.name && <span className="badge badge-primary">{item.category.name}</span>}
            <span className={`badge ${item.isAvailable ? 'badge-success' : 'badge-danger'}`}>
              {item.isAvailable ? 'Available' : 'Unavailable'}
            </span>
          </div>

          <h1 style={{ fontSize: 'var(--text-4xl)' }}>{item.name}</h1>
          <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--color-primary)' }}>
            {formatINR(item.price)}
          </div>
          <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>{item.description}</p>

          {item.isAvailable && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-md)', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
                <button className="btn btn-ghost btn-sm" style={{ border: 'none' }} onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">
                  <Minus size={16} />
                </button>
                <span style={{ padding: '0 16px', fontWeight: 600 }}>{qty}</span>
                <button className="btn btn-ghost btn-sm" style={{ border: 'none' }} onClick={() => setQty((q) => q + 1)} aria-label="Increase">
                  <Plus size={16} />
                </button>
              </div>

              <button className="btn btn-outline btn-lg" onClick={handleAdd}>
                <ShoppingBag size={18} /> Add to Cart — {formatINR(item.price * qty)}
              </button>

              <button
                className="btn btn-primary btn-lg"
                onClick={() => { addItem(item, qty); navigate('/checkout'); }}
              >
                <Zap size={18} /> Order Now
              </button>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div>
          <h2 style={{ marginBottom: 'var(--spacing-xl)' }}>You May Also Like</h2>
          <div className="grid-3">
            {related.map((r) => (
              <FoodCard key={r._id} item={r} onAddToCart={(it) => addItem(it, 1)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
