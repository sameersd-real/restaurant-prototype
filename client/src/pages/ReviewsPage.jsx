import { useEffect, useState } from 'react';
import { Send, AlertCircle, CheckCircle, MessageSquare } from 'lucide-react';
import { reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';

export default function ReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [myReview, setMyReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      reviewAPI.getApproved().then((r) => setReviews(r.data.data || [])),
      user ? reviewAPI.getMy().then((r) => setMyReview(r.data.data)).catch(() => {}) : Promise.resolve(),
    ]).finally(() => setLoading(false));
  };

  useEffect(load, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (comment.trim().length < 10) return setError('Review must be at least 10 characters.');
    setSubmitting(true);
    try {
      const res = await reviewAPI.submit({ rating, comment: comment.trim() });
      setMyReview(res.data.data);
      setSuccess('Thank you! Your review has been submitted and is awaiting approval.');
      setComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section-sm">
      <h1 style={{ marginBottom: 'var(--spacing-xl)' }}>Guest Reviews</h1>

      {user && (
        <div className="card card-body" style={{ marginBottom: 'var(--spacing-2xl)', maxWidth: 640 }}>
          {myReview ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>Your Submitted Review</h3>
                <span className={`badge ${myReview.status === 'Approved' ? 'badge-success' : myReview.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>
                  {myReview.status}
                </span>
              </div>
              <StarRating rating={myReview.rating} />
              <p style={{ color: 'var(--color-text-secondary)' }}>{myReview.comment}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
              <h3>Leave a Review</h3>
              {error && <div className="alert alert-danger"><AlertCircle size={16} /> <span>{error}</span></div>}
              {success && <div className="alert alert-success"><CheckCircle size={16} /> <span>{success}</span></div>}
              <div className="form-group">
                <label className="form-label">Your Rating</label>
                <StarRating rating={rating} size={24} interactive onChange={setRating} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="rev-comment">Your Experience</label>
                <textarea id="rev-comment" className="form-input" required minLength={10} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your dining experience (at least 10 characters)..." />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ alignSelf: 'flex-start' }}>
                <Send size={15} /> {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>
      )}

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : reviews.length === 0 ? (
        <div className="empty-state">
          <MessageSquare size={44} />
          <h3>No approved reviews yet</h3>
          <p>Be the first to share your experience!</p>
        </div>
      ) : (
        <div className="grid-3">
          {reviews.map((r) => (
            <div key={r._id} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
              <StarRating rating={r.rating} />
              <p style={{ color: 'var(--color-text-secondary)', flex: 1 }}>"{r.comment}"</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                <strong>{r.user?.name || 'Guest'}</strong>
                <span>{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
