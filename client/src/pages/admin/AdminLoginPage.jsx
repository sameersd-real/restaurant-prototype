import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin({ email, password });
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'var(--color-background)' }}>
      <div className="card card-body" style={{ width: '100%', maxWidth: 420, display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 52, height: 52, borderRadius: '50%', background: 'rgba(200,151,58,0.15)',
            color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px'
          }}>
            <ShieldCheck size={26} />
          </div>
          <h1>Admin Portal</h1>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
            Sign in with your administrator credentials
          </p>
        </div>

        {error && <div className="alert alert-danger"><AlertCircle size={16} /> <span>{error}</span></div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="a-email">Admin Email</label>
            <input id="a-email" type="email" className="form-input" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@theroyalspice.in" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="a-pass">Password</label>
            <input id="a-pass" type="password" className="form-input" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="alert alert-info" style={{ fontSize: 'var(--text-xs)' }}>
          <div>
            <strong>Seeded Admin:</strong> <code>admin@theroyalspice.in</code> • <code>Admin@123</code>
          </div>
        </div>
      </div>
    </div>
  );
}
