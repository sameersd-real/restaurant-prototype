import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, UtensilsCrossed } from 'lucide-react';
import { menuAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import FoodCard from '../components/FoodCard';
import Pagination from '../components/Pagination';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem } = useCart();

  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const [selectedCat, setSelectedCat] = useState(searchParams.get('category') || '');
  const [search, setSearch] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState('');

  useEffect(() => {
    menuAPI.getCategories().then((r) => setCategories(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (selectedCat) params.category = selectedCat;
    if (search.trim()) params.search = search.trim();
    if (availableOnly) params.available = 'true';

    menuAPI.getItems(params)
      .then((r) => {
        setItems(r.data.data || []);
        setPagination(r.data.pagination || { page: 1, pages: 1 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedCat, search, availableOnly, page]);

  const handleCatChange = (catId) => {
    setSelectedCat(catId);
    setPage(1);
    if (catId) setSearchParams({ category: catId });
    else setSearchParams({});
  };

  const handleAdd = (item) => {
    addItem(item, 1);
    setToast(`Added "${item.name}" to cart`);
    setTimeout(() => setToast(''), 2500);
  };

  return (
    <div>
      {toast && (
        <div className="alert alert-success" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 'var(--z-toast)', boxShadow: 'var(--shadow-lg)' }}>
          {toast}
        </div>
      )}

      <div className="page-header">
        <div className="container">
          <h1>Our Menu</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 4 }}>
            Discover dishes crafted with fresh seasonal ingredients.
          </p>
        </div>
      </div>

      <div className="container section-sm">
        {/* Search & Filter Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-md)', alignItems: 'center', marginBottom: 'var(--spacing-xl)' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={{ paddingLeft: 40 }}
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 500 }}>
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => { setAvailableOnly(e.target.checked); setPage(1); }}
            />
            Available only
          </label>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap', marginBottom: 'var(--spacing-xl)' }}>
          <button
            className={`btn btn-sm ${!selectedCat ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => handleCatChange('')}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              className={`btn btn-sm ${selectedCat === c._id ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => handleCatChange(c._id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <UtensilsCrossed size={42} />
            <h3>No dishes found</h3>
            <p>Try adjusting your search or category filter.</p>
          </div>
        ) : (
          <>
            <div className="grid-auto">
              {items.map((item) => (
                <FoodCard key={item._id} item={item} onAddToCart={handleAdd} />
              ))}
            </div>
            <Pagination page={pagination.page} pages={pagination.pages} onPage={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
