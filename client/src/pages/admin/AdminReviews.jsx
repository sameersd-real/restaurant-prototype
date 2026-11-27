import { useEffect, useState } from 'react';
import { Trash2, Check, X } from 'lucide-react';
import { reviewAPI } from '../../services/api';
import StarRating from '../../components/StarRating';
import Pagination from '../../components/Pagination';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const params = { page, limit: 15 };
    if (status) params.status = status;
    reviewAPI.adminGetAll(params)
      .then((r) => {
        setReviews(r.data.data || []);
        setPagination(r.data.pagination || { page: 1, pages: 1 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, [page, status]);

  const updateStatus = async (id, newStatus) => {
    try {
      await reviewAPI.adminUpdate(id, { status: newStatus });
      load();
    } catch {}
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await reviewAPI.adminDelete(id);
      load();
    } catch {}
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      <h1>Reviews Moderation</h1>

      <div className="card card-body" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <label className="form-label" style={{ margin: 0 }}>Status:</label>
        <select className="form-input" style={{ width: 180 }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr><th>Customer</th><th>Rating</th><th>Comment</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r._id}>
                    <td><strong>{r.user?.name || 'Guest'}</strong></td>
                    <td><StarRating rating={r.rating} /></td>
                    <td style={{ maxWidth: 320 }}>{r.comment}</td>
                    <td>
                      <span className={`badge ${r.status === 'Approved' ? 'badge-success' : r.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-primary btn-sm" title="Approve" onClick={() => updateStatus(r._id, 'Approved')}><Check size={14} /></button>
                        <button className="btn btn-ghost btn-sm" title="Reject" onClick={() => updateStatus(r._id, 'Rejected')}><X size={14} /></button>
                        <button className="btn btn-danger btn-sm" title="Delete" onClick={() => handleDelete(r._id)}><Trash2 size={14} /></button>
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
