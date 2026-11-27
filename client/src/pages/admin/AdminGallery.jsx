import { useEffect, useState } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import { settingsAPI, getImageUrl } from '../../services/api';

export default function AdminGallery() {
  const [gallery, setGallery] = useState([]);
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = () => {
    settingsAPI.get().then((r) => setGallery(r.data.data?.gallery || [])).catch(() => {});
  };

  useEffect(load, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('caption', caption);
      await settingsAPI.addGallery(fd);
      setFile(null);
      setCaption('');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this photo?')) return;
    try {
      await settingsAPI.deleteGallery(id);
      load();
    } catch {}
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      <h1>Gallery Management</h1>

      <form onSubmit={handleUpload} className="card card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'end' }}>
        <div className="form-group" style={{ flex: '1 1 220px' }}>
          <label className="form-label">Select Image</label>
          <input type="file" accept="image/*" className="form-input" required onChange={(e) => setFile(e.target.files[0])} />
        </div>
        <div className="form-group" style={{ flex: '1 1 220px' }}>
          <label className="form-label">Caption (optional)</label>
          <input className="form-input" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="e.g. Signature Pasta" />
        </div>
        <button type="submit" className="btn btn-primary" disabled={uploading}>
          <Upload size={16} /> {uploading ? 'Uploading...' : 'Upload Photo'}
        </button>
      </form>

      <div className="grid-3">
        {gallery.map((img) => (
          <div key={img._id} className="card" style={{ position: 'relative', height: 220 }}>
            <img src={getImageUrl(img.url)} alt={img.caption || 'Gallery'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <button
              className="btn btn-danger btn-sm"
              style={{ position: 'absolute', top: 10, right: 10 }}
              onClick={() => handleDelete(img._id)}
              aria-label="Delete photo"
            >
              <Trash2 size={14} />
            </button>
            {img.caption && (
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.6)', color: '#fff', padding: '6px 10px', fontSize: 'var(--text-xs)' }}>
                {img.caption}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
