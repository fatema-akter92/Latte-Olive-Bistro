import { useEffect, useState } from 'react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [filter, setFilter] = useState('');

  const load = () => {
    api.get('/payments/').then((res) => setPayments(res.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const markPaid = async (id) => {
    await api.post(`/payments/${id}/pay/`);
    load();
  };

  const filtered = filter ? payments.filter((p) => p.payment_status === filter) : payments;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '2rem' }}>Billing &amp; Payment Management</h1>
        <select className="form-control" style={{ width: 'auto', minWidth: '160px' }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Payments</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Transaction</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.order_number}</strong></td>
                  <td>{p.customer_name}</td>
                  <td style={{ fontWeight: 700 }}>${Number(p.amount).toFixed(2)}</td>
                  <td>{p.payment_method}</td>
                  <td><StatusBadge status={p.payment_status} /></td>
                  <td>{p.transaction_id || '-'}</td>
                  <td>
                    {p.payment_status === 'Pending' && (
                      <button onClick={() => markPaid(p.id)} className="btn btn-secondary btn-sm">
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
