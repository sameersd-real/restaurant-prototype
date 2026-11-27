import { useEffect, useState } from 'react';
import { Save, CheckCircle, AlertCircle } from 'lucide-react';
import { settingsAPI } from '../../services/api';

const DEFAULT_HOURS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => ({
  day, open: '11:00', close: '22:00', isClosed: false,
}));

export default function AdminSettings() {
  const [form, setForm] = useState({
    restaurantName: '', description: '', phone: '', whatsappNumber: '',
    address: '', email: '', heroTagline: '', seatingCapacity: 50,
    socialLinks: { facebook: '', instagram: '', twitter: '', youtube: '' },
    openingHours: DEFAULT_HOURS,
  });
  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    settingsAPI.get()
      .then((r) => {
        const d = r.data.data;
        if (d) {
          setForm({
            restaurantName: d.restaurantName || '',
            description: d.description || '',
            phone: d.phone || '',
            whatsappNumber: d.whatsappNumber || '',
            address: d.address || '',
            email: d.email || '',
            heroTagline: d.heroTagline || '',
            seatingCapacity: d.seatingCapacity || 50,
            socialLinks: { facebook: '', instagram: '', twitter: '', youtube: '', ...(d.socialLinks || {}) },
            openingHours: d.openingHours?.length ? d.openingHours : DEFAULT_HOURS,
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const updateHour = (idx, key, val) => {
    setForm((prev) => ({
      ...prev,
      openingHours: prev.openingHours.map((h, i) => (i === idx ? { ...h, [key]: val } : h)),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const fd = new FormData();
      fd.append('restaurantName', form.restaurantName);
      fd.append('description', form.description);
      fd.append('phone', form.phone);
      fd.append('whatsappNumber', form.whatsappNumber.replace(/\D/g, ''));
      fd.append('address', form.address);
      fd.append('email', form.email);
      fd.append('heroTagline', form.heroTagline);
      fd.append('seatingCapacity', form.seatingCapacity);
      fd.append('socialLinks', JSON.stringify(form.socialLinks));
      fd.append('openingHours', JSON.stringify(form.openingHours));
      if (logo) fd.append('logo', logo);

      await settingsAPI.update(fd);
      setMsg('Restaurant settings saved successfully.');
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)', maxWidth: 860 }}>
      <h1>Restaurant Settings</h1>

      {msg && <div className="alert alert-success"><CheckCircle size={18} /> <span>{msg}</span></div>}
      {err && <div className="alert alert-danger"><AlertCircle size={18} /> <span>{err}</span></div>}

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
        <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3>General & WhatsApp Configuration</h3>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Restaurant Name</label>
              <input className="form-input" required value={form.restaurantName} onChange={(e) => setForm({ ...form, restaurantName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Hero Tagline</label>
              <input className="form-input" value={form.heroTagline} onChange={(e) => setForm({ ...form, heroTagline: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">WhatsApp Order Number (with country code)</label>
              <input className="form-input" required value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} placeholder="e.g. 15551234567" />
            </div>
            <div className="form-group">
              <label className="form-label">Seating Capacity (for Reservations)</label>
              <input type="number" min="1" className="form-input" required value={form.seatingCapacity} onChange={(e) => setForm({ ...form, seatingCapacity: Number(e.target.value) })} />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Logo Upload</label>
            <input type="file" accept="image/*" className="form-input" onChange={(e) => setLogo(e.target.files[0])} />
          </div>
        </div>

        <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3>Opening Hours</h3>
          {form.openingHours.map((h, i) => (
            <div key={h.day} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <strong style={{ minWidth: 100 }}>{h.day}</strong>
              <input type="time" className="form-input" style={{ width: 130 }} disabled={h.isClosed} value={h.open} onChange={(e) => updateHour(i, 'open', e.target.value)} />
              <span>to</span>
              <input type="time" className="form-input" style={{ width: 130 }} disabled={h.isClosed} value={h.close} onChange={(e) => updateHour(i, 'close', e.target.value)} />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={h.isClosed} onChange={(e) => updateHour(i, 'isClosed', e.target.checked)} /> Closed
              </label>
            </div>
          ))}
        </div>

        <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3>Social Links</h3>
          <div className="grid-2">
            {['facebook', 'instagram', 'twitter', 'youtube'].map((net) => (
              <div key={net} className="form-group">
                <label className="form-label" style={{ textTransform: 'capitalize' }}>{net}</label>
                <input
                  className="form-input"
                  value={form.socialLinks[net] || ''}
                  onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, [net]: e.target.value } })}
                  placeholder={`https://${net}.com/...`}
                />
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={saving} style={{ alignSelf: 'flex-start' }}>
          <Save size={18} /> {saving ? 'Saving Settings...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
