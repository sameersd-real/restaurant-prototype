import { useState } from 'react';
import { Save, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data.user);
      setMsg('Profile updated successfully.');
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container section-sm" style={{ maxWidth: 600 }}>
      <h1 style={{ marginBottom: 'var(--spacing-xl)' }}>My Profile</h1>

      {msg && <div className="alert alert-success" style={{ marginBottom: 16 }}><CheckCircle size={18} /> <span>{msg}</span></div>}
      {err && <div className="alert alert-danger" style={{ marginBottom: 16 }}><AlertCircle size={18} /> <span>{err}</span></div>}

      <form onSubmit={handleSubmit} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
        <div className="form-group">
          <label className="form-label" htmlFor="p-name">Full Name</label>
          <input id="p-name" className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="p-phone">Phone Number</label>
          <input id="p-phone" className="form-input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="p-addr">Default Delivery Address</label>
          <textarea id="p-addr" className="form-input" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
