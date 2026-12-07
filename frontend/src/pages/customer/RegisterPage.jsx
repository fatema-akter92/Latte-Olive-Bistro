import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const BG_IMAGE =
  'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1800&q=85';

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/menu');
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === 'object') {
        const firstErr = Object.values(data).flat()[0];
        setError(String(firstErr));
      } else {
        setError('Registration failed. Please try again.');
      }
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
      <div className="card" style={{ maxWidth: '550px', width: '100%', background: 'rgba(255, 255, 255, 0.94)', backdropFilter: 'blur(12px)' }}>
        <div className="card-body" style={{ padding: '34px' }}>
          <h2 style={{ marginBottom: '6px', fontSize: '1.85rem' }}>Create Account</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '22px', fontSize: '0.92rem' }}>
            Join Latte &amp; Olive Bistro to place orders, book tables, and track deliveries.
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input name="first_name" className="form-control" value={form.first_name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input name="last_name" className="form-control" value={form.last_name} onChange={handleChange} required />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Username</label>
                <input name="username" className="form-control" value={form.username} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input name="email" type="email" className="form-control" value={form.email} onChange={handleChange} required />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Password (min 6 chars)</label>
                <input name="password" type="password" className="form-control" value={form.password} onChange={handleChange} required minLength={6} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input name="phone" className="form-control" value={form.phone} onChange={handleChange} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Address</label>
              <input name="address" className="form-control" value={form.address} onChange={handleChange} />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Creating Account...' : 'Register'}
            </button>
          </form>

          <p style={{ marginTop: '18px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--muted)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--latte)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
