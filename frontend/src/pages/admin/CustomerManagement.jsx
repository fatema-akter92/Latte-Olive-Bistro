import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function CustomerManagement() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/customers/').then((res) => setCustomers(res.data)).catch(() => {});
  }, []);

  const filtered = customers.filter(
    (c) =>
      c.username.toLowerCase().includes(search.toLowerCase()) ||
      `${c.first_name} ${c.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '2rem' }}>Customer Management</h1>
        <input
          className="form-control"
          style={{ maxWidth: '260px' }}
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.username}</strong></td>
                  <td>{c.first_name} {c.last_name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone || '-'}</td>
                  <td><span className="badge badge-sand">{c.order_count ?? 0}</span></td>
                  <td style={{ fontWeight: 700 }}>${Number(c.total_spent || 0).toFixed(2)}</td>
                  <td>{new Date(c.date_joined).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
