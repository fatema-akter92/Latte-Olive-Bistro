import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, DollarSign } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.put('/profile/', form);
      await refreshProfile();
      setMsg('Profile updated successfully!');
    } catch {
      setMsg('Failed to update profile.');
    }
  };

  const initials = `${user?.first_name?.[0] || user?.username?.[0] || 'U'}${user?.last_name?.[0] || ''}`.toUpperCase();

  return (
    <div className="container page-wrapper" style={{ maxWidth: '720px' }}>
      <div className="card" style={{ marginBottom: '22px' }}>
        <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'var(--latte)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.35rem',
                fontWeight: 700,
              }}
            >
              {initials}
            </div>
            <div>
              <h1 style={{ fontSize: '1.6rem' }}>
                {user?.first_name || user?.username} {user?.last_name}
              </h1>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                <span className="badge badge-latte" style={{ textTransform: 'uppercase' }}>{user?.role}</span>
                <span style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>@{user?.username}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ background: 'var(--oat)', padding: '10px 16px', borderRadius: '10px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>
                <ShoppingBag size={12} style={{ marginRight: 4 }} />Orders
              </div>
              <strong style={{ fontSize: '1.15rem' }}>{user?.order_count ?? 0}</strong>
            </div>
            <div style={{ background: 'var(--oat)', padding: '10px 16px', borderRadius: '10px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>
                <DollarSign size={12} style={{ marginRight: 2 }} />Spent
              </div>
              <strong style={{ fontSize: '1.15rem' }}>${Number(user?.total_spent || 0).toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h2>Account Details</h2>
            <Link to="/orders" className="btn btn-outline btn-sm">View My Orders</Link>
          </div>

          {msg && <div className="alert alert-success">{msg}</div>}

          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  className="form-control"
                  value={form.first_name}
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  className="form-control"
                  value={form.last_name}
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  className="form-control"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Delivery / Contact Address</label>
              <textarea
                className="form-control"
                rows="2"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary">Save Changes</button>
          </form>
        </div>
      </div>
    </div>
  );
}
