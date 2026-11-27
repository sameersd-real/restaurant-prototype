import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="container section" style={{ textAlign: 'center', maxWidth: 520 }}>
      <h1 style={{ fontSize: 'var(--text-5xl)', color: 'var(--color-primary)' }}>404</h1>
      <h2 style={{ margin: '12px 0' }}>Page Not Found</h2>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xl)' }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="btn btn-primary">
        <Home size={16} /> Back to Home
      </Link>
    </div>
  );
}
