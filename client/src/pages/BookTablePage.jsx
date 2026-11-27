import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { reservationAPI } from '../services/api';

export default function BookTablePage() {
  const { user } = useAuth();
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    customerName: user?.name || '',
    customerPhone: user?.phone || '',
    reservationDate: today,
    fromTime: '19:00',
    toTime: '20:30',
    guestCount: 2,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.fromTime >= form.toTime) {
      return setError('End time must be after start time.');
    }
    setLoading(true);
    try {
      const res = await reservationAPI.create(form);
      setCreated(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit reservation');
    } finally {
      setLoading(false);
    }
  };

  if (created) {
    return (
      <div className="container section-sm" style={{ maxWidth: 560 }}>
        <div className="card card-body" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)', alignItems: 'center' }}>
          <CheckCircle size={52} color="var(--color-success)" />
          <h2>Reservation Request Submitted</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Your table request for <strong>{created.guestCount} guests</strong> on{' '}
            <strong>{new Date(created.reservationDate).toLocaleDateString()}</strong> ({created.fromTime} – {created.toTime}) is currently{' '}
            <span className="badge badge-warning">Pending</span> admin confirmation.
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <Link to="/my-bookings" className="btn btn-primary">View My Bookings</Link>
            <button className="btn btn-ghost" onClick={() => setCreated(null)}>Book Another</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-sm" style={{ maxWidth: 640 }}>
      <h1 style={{ marginBottom: 8 }}>Reserve a Table</h1>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xl)' }}>
        Book your dining experience in advance. Confirmation is reviewed by our host team.
      </p>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: 'var(--spacing-lg)' }}>
          <AlertCircle size={18} /> <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label" htmlFor="r-name">Customer Name</label>
            <input id="r-name" className="form-input" required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="r-phone">Phone Number</label>
            <input id="r-phone" className="form-input" required value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label" htmlFor="r-date">Reservation Date</label>
            <input id="r-date" type="date" className="form-input" min={today} required value={form.reservationDate} onChange={(e) => setForm({ ...form, reservationDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="r-guests">Number of Guests</label>
            <input id="r-guests" type="number" className="form-input" min={1} max={50} required value={form.guestCount} onChange={(e) => setForm({ ...form, guestCount: Number(e.target.value) })} />
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label" htmlFor="r-from">From Time</label>
            <input id="r-from" type="time" className="form-input" required value={form.fromTime} onChange={(e) => setForm({ ...form, fromTime: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="r-to">To Time</label>
            <input id="r-to" type="time" className="form-input" required value={form.toTime} onChange={(e) => setForm({ ...form, toTime: e.target.value })} />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
          <CalendarCheck size={18} /> {loading ? 'Submitting Request...' : 'Submit Reservation Request'}
        </button>
      </form>
    </div>
  );
}
