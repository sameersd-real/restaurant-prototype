import { useEffect, useState } from 'react';
import { reservationAPI } from '../../services/api';
import Pagination from '../../components/Pagination';

const STATUSES = ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'];

export default function AdminReservations() {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const params = { page, limit: 15 };
    if (status) params.status = status;
    reservationAPI.adminGetAll(params)
      .then((r) => {
        setBookings(r.data.data || []);
        setPagination(r.data.pagination || { page: 1, pages: 1 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, [page, status]);

  const updateStatus = async (id, newStatus) => {
    try {
      await reservationAPI.adminUpdateStatus(id, { status: newStatus });
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update reservation');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      <h1>Table Reservations</h1>

      <div className="card card-body" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <label className="form-label" style={{ margin: 0 }}>Filter Status:</label>
        <select className="form-input" style={{ width: 200 }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Guests</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td>{new Date(b.reservationDate).toLocaleDateString()}</td>
                    <td>{b.fromTime} – {b.toTime}</td>
                    <td><strong>{b.customerName}</strong></td>
                    <td>{b.customerPhone}</td>
                    <td>{b.guestCount}</td>
                    <td><span className="badge badge-primary">{b.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {b.status === 'Pending' && (
                          <>
                            <button className="btn btn-primary btn-sm" onClick={() => updateStatus(b._id, 'Confirmed')}>Confirm</button>
                            <button className="btn btn-danger btn-sm" onClick={() => updateStatus(b._id, 'Rejected')}>Reject</button>
                          </>
                        )}
                        {b.status === 'Confirmed' && (
                          <>
                            <button className="btn btn-secondary btn-sm" onClick={() => updateStatus(b._id, 'Completed')}>Complete</button>
                            <button className="btn btn-ghost btn-sm" onClick={() => updateStatus(b._id, 'Cancelled')}>Cancel</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={pagination.page} pages={pagination.pages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
