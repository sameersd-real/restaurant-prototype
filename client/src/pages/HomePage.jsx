import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, Clock, Users, Star, ArrowRight, Utensils, CalendarCheck, MapPin, Phone, Sparkles } from 'lucide-react';
import { menuAPI, reviewAPI, getImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import FoodCard from '../components/FoodCard';
import StarRating from '../components/StarRating';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1600&q=80';

export default function HomePage() {
  const { settings } = useOutletContext() || {};
  const { addItem } = useCart();
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    menuAPI.getItems({ featured: 'true', limit: 6 }).then((r) => setFeatured(r.data.data || [])).catch(() => {});
    menuAPI.getCategories().then((r) => setCategories(r.data.data || [])).catch(() => {});
    reviewAPI.getApproved().then((r) => setReviews((r.data.data || []).slice(0, 3))).catch(() => {});
  }, []);

  const handleAdd = (item) => {
    addItem(item, 1);
    setToast(`Added "${item.name}" to your order`);
    setTimeout(() => setToast(''), 2500);
  };

  const s = settings || {};

  return (
    <div>
      {toast && (
        <div className="alert alert-success" style={{ position: 'fixed', top: 84, right: 24, zIndex: 'var(--z-toast)', boxShadow: 'var(--shadow-lg)' }}>
          {toast}
        </div>
      )}

      {/* Hero Section with Rich Indian Feast Photography */}
      <section style={{
        minHeight: '84vh',
        backgroundImage: `linear-gradient(120deg, rgba(18, 12, 10, 0.88) 0%, rgba(45, 22, 16, 0.72) 55%, rgba(18, 12, 10, 0.82) 100%), url(${HERO_IMAGE})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        padding: 'var(--spacing-3xl) 0'
      }}>
        <div className="container" style={{ maxWidth: 860, textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="badge" style={{
              background: 'rgba(217, 119, 6, 0.25)',
              color: '#fcd34d',
              border: '1px solid rgba(252, 211, 77, 0.35)',
              marginBottom: 'var(--spacing-md)',
              padding: '6px 14px'
            }}>
              <Sparkles size={13} /> Welcome to {s.restaurantName || 'The Royal Spice'}
            </span>
            <h1 style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4rem)', color: '#fff', marginBottom: 'var(--spacing-lg)', textShadow: '0 4px 24px rgba(0,0,0,0.45)' }}>
              {s.heroTagline || 'A Royal Feast of Authentic Indian Flavors'}
            </h1>
            <p style={{ fontSize: 'var(--text-lg)', color: 'rgba(255,255,255,0.88)', marginBottom: 'var(--spacing-2xl)', lineHeight: 1.75, maxWidth: 680, marginInline: 'auto' }}>
              {s.description || 'Hand-roasted spices, slow-cooked royal curries, charcoal tandoor classics, and warm Indian hospitality.'}
            </p>
            <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/menu" className="btn btn-primary btn-lg">
                Order Online <ArrowRight size={18} />
              </Link>
              <Link to="/book-table" className="btn btn-outline btn-lg" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.65)', background: 'rgba(255,255,255,0.08)' }}>
                <CalendarCheck size={18} /> Book a Table
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Popular Categories */}
      {categories.length > 0 && (
        <section className="section-sm" style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h2 style={{ fontSize: 'var(--text-2xl)' }}>Explore Our Kitchen</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>Browse by your favorite Indian course</p>
              </div>
              <Link to="/menu" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                Full Menu <ArrowRight size={16} />
              </Link>
            </div>
            <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
              {categories.map((c) => (
                <Link
                  key={c._id}
                  to={`/menu?category=${c._id}`}
                  className="card"
                  style={{
                    padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)',
                    fontWeight: 600, color: 'var(--color-text)', borderRadius: 'var(--radius-full)'
                  }}
                >
                  <Utensils size={15} color="var(--color-primary)" />
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Dishes */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl)' }}>
            <span className="badge badge-primary" style={{ marginBottom: 'var(--spacing-sm)' }}>Chef's Signature Selection</span>
            <h2>Most Loved Indian Dishes</h2>
            <p style={{ color: 'var(--color-text-secondary)', maxWidth: 560, margin: '8px auto 0' }}>
              Add dishes to your cart or click Order Now for instant WhatsApp ordering.
            </p>
          </div>
          {featured.length > 0 ? (
            <div className="grid-auto">
              {featured.map((item) => (
                <FoodCard key={item._id} item={item} onAddToCart={handleAdd} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Utensils size={36} />
              <h3>Menu is being prepared</h3>
              <p>Check back soon or browse all available dishes.</p>
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: 'var(--spacing-2xl)' }}>
            <Link to="/menu" className="btn btn-outline btn-lg">View Complete Menu</Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section" style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl)' }}>
            <h2>The Royal Spice Promise</h2>
          </div>
          <div className="grid-4">
            {[
              { icon: Award, title: 'Authentic Spices', desc: 'Whole spices hand-roasted & ground fresh daily in our kitchen.' },
              { icon: Clock, title: 'Instant WhatsApp Order', desc: 'Place your order in seconds with transparent INR pricing.' },
              { icon: Users, title: 'Master Khansamas', desc: 'Heirloom recipes from Old Delhi, Hyderabad, and Rajasthan.' },
              { icon: Star, title: 'Pure Veg & Non-Veg', desc: 'Dedicated prep stations and clear Veg/Non-Veg indicators.' },
            ].map((f, i) => (
              <div key={i} className="card card-body" style={{ textAlign: 'center' }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 'var(--radius-md)',
                  background: 'rgba(200,151,58,0.14)', color: 'var(--color-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--spacing-md)'
                }}>
                  <f.icon size={24} />
                </div>
                <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--spacing-xs)' }}>{f.title}</h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      {reviews.length > 0 && (
        <section className="section">
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl)' }}>
              <h2>Guest Testimonials</h2>
            </div>
            <div className="grid-3">
              {reviews.map((r) => (
                <div key={r._id} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                  <StarRating rating={r.rating} />
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', flex: 1 }}>"{r.comment}"</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: '50%', background: 'var(--color-primary)',
                      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 'var(--text-sm)'
                    }}>
                      {r.user?.name?.[0]?.toUpperCase() || 'G'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{r.user?.name || 'Guest'}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{new Date(r.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 'var(--spacing-xl)' }}>
              <Link to="/reviews" className="btn btn-ghost">Read & Leave Reviews</Link>
            </div>
          </div>
        </section>
      )}

      {/* Gallery Preview */}
      {s.gallery?.length > 0 && (
        <section className="section-sm" style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xl)' }}>
              <h2>From Our Kitchen & Dining Room</h2>
              <Link to="/gallery" className="btn btn-ghost btn-sm">View All</Link>
            </div>
            <div className="grid-3">
              {s.gallery.slice(0, 6).map((img) => (
                <div key={img._id} className="card" style={{ height: 220 }}>
                  <img src={getImageUrl(img.url)} alt={img.caption || 'Gallery'} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Location & CTA */}
      <section className="section" style={{ background: 'var(--color-secondary)', color: '#fff', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: 680 }}>
          <h2 style={{ color: '#fff', marginBottom: 'var(--spacing-md)' }}>Hungry? Order Fresh or Reserve Your Table</h2>
          <p style={{ color: 'rgba(255,255,255,0.84)', marginBottom: 'var(--spacing-xl)' }}>
            {s.address && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginRight: 16 }}><MapPin size={15} /> {s.address}</span>}
            {s.phone && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Phone size={15} /> {s.phone}</span>}
          </p>
          <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/menu" className="btn btn-primary btn-lg">Order Food Now</Link>
            <Link to="/book-table" className="btn btn-outline btn-lg" style={{ color: '#fff', borderColor: '#fff' }}>Reserve a Table</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
