import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, XCircle } from 'lucide-react';
import { reservationAPI } from '../services/api';

const statusBadge = (s) => {
  const map = { Pending: 'badge-warning', Confirmed: 'badge-success', Rejected: 'badge-danger', Cancelled: 'badge-muted', Completed: 'badge-info' };
  return map[s] || 'badge-muted';
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    reservationAPI.getMy()
      .then((r) => setBookings(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try {
      await reservationAPI.cancel(id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to cancel reservation');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="container section-sm">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xl)', flexWrap: 'wrap', gap: 12 }}>
        <h1>My Table Reservations</h1>
        <Link to="/book-table" className="btn btn-primary btn-sm">
          <CalendarCheck size={16} /> New Reservation
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="empty-state">
          <CalendarCheck size={48} />
          <h3>No reservations yet</h3>
          <p style={{ marginBottom: 16 }}>Book a table for your next visit.</p>
          <Link to="/book-table" className="btn btn-primary">Book a Table</Link>
        </div>
      ) : (
        <div className="grid-auto">
          {bookings.map((b) => (
            <div key={b._id} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{new Date(b.reservationDate).toLocaleDateString()}</strong>
                <span className={`badge ${statusBadge(b.status)}`}>{b.status}</span>
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                Time: {b.fromTime} – {b.toTime}
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                Guests: <strong>{b.guestCount}</strong>
              </div>
              {b.adminNotes && (
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Note: {b.adminNotes}</div>
              )}
              {['Pending', 'Confirmed'].includes(b.status) && (
                <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)', marginTop: 8 }} onClick={() => handleCancel(b._id)}>
                  <XCircle size={14} /> Cancel Reservation
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
