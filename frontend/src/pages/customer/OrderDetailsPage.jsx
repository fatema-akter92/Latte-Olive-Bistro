import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CreditCard, Printer, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

const STEPS = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed'];

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchOrder = () => {
    api
      .get(`/orders/${id}/`)
      .then((res) => setOrder(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handlePayNow = async () => {
    if (!order?.payment) return;
    setPaying(true);
    try {
      await api.post(`/payments/${order.payment.id}/pay/`, {
        payment_method: order.payment.payment_method,
      });
      setMsg('Payment completed successfully!');
      fetchOrder();
    } catch (err) {
      setMsg(err.response?.data?.detail || 'Payment failed.');
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <div className="container page-wrapper">Loading order...</div>;
  if (!order) return <div className="container page-wrapper">Order not found.</div>;

  const currentStepIdx = STEPS.indexOf(order.status);

  return (
    <div className="container page-wrapper" style={{ maxWidth: '860px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
        <Link to="/orders" className="btn btn-outline btn-sm">
          <ArrowLeft size={15} /> Back to My Orders
        </Link>
        <button onClick={() => window.print()} className="btn btn-outline btn-sm">
          <Printer size={15} /> Print Bill
        </button>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      {/* Live Order Progress Bar */}
      {order.status !== 'Cancelled' && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <div className="card-body">
            <h4 style={{ marginBottom: '14px', fontSize: '0.95rem', color: 'var(--muted)' }}>Order Progress</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
              {STEPS.map((step, idx) => {
                const done = idx <= currentStepIdx;
                return (
                  <div
                    key={step}
                    style={{
                      flex: 1,
                      minWidth: '90px',
                      textAlign: 'center',
                      padding: '10px 6px',
                      borderRadius: '10px',
                      background: done ? 'var(--olive-light)' : 'var(--oat)',
                      color: done ? '#3D4A32' : 'var(--muted)',
                      fontWeight: done ? 700 : 500,
                      fontSize: '0.84rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                    }}
                  >
                    {done && <CheckCircle2 size={14} />}
                    {step}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem' }}>Bill &amp; Order {order.order_number}</h1>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                Placed on {new Date(order.created_at).toLocaleString()}
                {order.table_number ? ` • Table ${order.table_number}` : ' • Takeaway'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <StatusBadge status={order.status} />
              {order.payment && <StatusBadge status={order.payment.payment_status} />}
            </div>
          </div>

          <div className="table-wrap" style={{ marginBottom: '20px' }}>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Unit Price</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.food_name}</strong></td>
                    <td>${Number(item.unit_price).toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td style={{ fontWeight: 700 }}>${Number(item.subtotal).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {order.notes && (
            <p style={{ marginBottom: '16px', fontSize: '0.92rem', color: 'var(--muted)' }}>
              <strong>Notes:</strong> {order.notes}
            </p>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              padding: '18px',
              background: 'var(--oat)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <div>
              <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                Payment Method: <strong>{order.payment?.payment_method || 'Cash'}</strong>
                {order.payment?.transaction_id && ` • ${order.payment.transaction_id}`}
              </div>
              <div style={{ fontSize: '1.55rem', fontWeight: 700, color: 'var(--mocha)' }}>
                Total Bill: ${Number(order.total_amount).toFixed(2)}
              </div>
            </div>

            {order.payment?.payment_status === 'Pending' && order.status !== 'Cancelled' && (
              <button onClick={handlePayNow} className="btn btn-secondary" disabled={paying}>
                <CreditCard size={17} />
                {paying ? 'Processing...' : 'Pay Now (Simulated)'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
