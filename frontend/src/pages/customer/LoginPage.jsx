import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const BG_IMAGE =
  'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1800&q=85';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(username, password);
      if (user.role === 'admin' || user.role === 'staff') {
        navigate('/admin');
      } else {
        navigate('/menu');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 74px)',
        backgroundImage: `linear-gradient(rgba(44, 28, 18, 0.34), rgba(44, 28, 18, 0.44)), url(${BG_IMAGE})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
      }}
    >
      <div className="card" style={{ maxWidth: '440px', width: '100%', background: 'rgba(255, 255, 255, 0.94)', backdropFilter: 'blur(12px)' }}>
        <div className="card-body" style={{ padding: '34px' }}>
          <h2 style={{ marginBottom: '6px', fontSize: '1.85rem' }}>Welcome Back</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '22px', fontSize: '0.92rem' }}>
            Sign in to order food or reserve your table at Latte &amp; Olive Bistro.
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="Enter your username"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div
            style={{
              marginTop: '20px',
              padding: '12px 14px',
              background: 'var(--oat)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.84rem',
              color: 'var(--mocha)',
              border: '1px solid var(--border)',
            }}
          >
            <strong style={{ display: 'block', marginBottom: '4px' }}>Demo Accounts:</strong>
            <div><strong>Admin:</strong> <code>meem</code> &bull; <code>meem123</code></div>
            <div><strong>Staff:</strong> <code>staff</code> &bull; <code>staff123</code></div>
          </div>

          <p style={{ marginTop: '18px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--muted)' }}>
            New customer? <Link to="/register" style={{ color: 'var(--latte)', fontWeight: 600 }}>Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
