import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Image as ImageIcon } from 'lucide-react';
import { getImageUrl } from '../services/api';
import Modal from '../components/Modal';

export default function GalleryPage() {
  const { settings } = useOutletContext() || {};
  const gallery = settings?.gallery || [];
  const [selected, setSelected] = useState(null);

  return (
    <div className="container section-sm">
      <h1 style={{ marginBottom: 8 }}>Our Gallery</h1>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xl)' }}>
        Moments, dishes, and ambiance from {settings?.restaurantName || 'our restaurant'}.
      </p>

      {gallery.length === 0 ? (
        <div className="empty-state">
          <ImageIcon size={48} />
          <h3>Gallery is empty</h3>
          <p>Photos uploaded from the admin panel will appear here.</p>
        </div>
      ) : (
        <div className="grid-3">
          {gallery.map((img) => (
            <div
              key={img._id}
              className="card"
              onClick={() => setSelected(img)}
              style={{ cursor: 'pointer', height: 260, position: 'relative' }}
            >
              <img
                src={getImageUrl(img.url)}
                alt={img.caption || 'Restaurant gallery'}
                loading="lazy"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {img.caption && (
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0,
                  padding: '8px 12px', background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 'var(--text-xs)'
                }}>
                  {img.caption}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.caption || 'Photo'} maxWidth={780}>
        {selected && (
          <img
            src={getImageUrl(selected.url)}
            alt={selected.caption || 'Preview'}
            style={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: 'var(--radius-sm)' }}
          />
        )}
      </Modal>
    </div>
  );
}
