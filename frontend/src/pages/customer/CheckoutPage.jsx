import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Armchair, Banknote, CreditCard, Smartphone } from 'lucide-react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';

const PAYMENT_OPTIONS = [
  { value: 'Cash', label: 'Cash', icon: Banknote },
  { value: 'Card', label: 'Card', icon: CreditCard },
  { value: 'Mobile Banking', label: 'Mobile Banking', icon: Smartphone },
];

export default function CheckoutPage() {
  const { cart, fetchCart } = useCart();
  const navigate = useNavigate();
  const [tables, setTables] = useState([]);
  const [tableId, setTableId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/tables/')
      .then((res) => setTables(res.data.filter((t) => t.status === 'Available')))
      .catch(() => {});
  }, []);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = { payment_method: paymentMethod, notes };
      if (tableId) payload.table = Number(tableId);
      const res = await api.post('/orders/', payload);
      await fetchCart();
      navigate(`/orders/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="container page-wrapper" style={{ maxWidth: '640px' }}>
        <div className="alert alert-error">Your cart is empty. Add items before checking out.</div>
      </div>
    );
  }

  return (
    <div className="container page-wrapper" style={{ maxWidth: '940px' }}>
      <h1 style={{ fontSize: '2.1rem', marginBottom: '22px' }}>Checkout</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: '16px' }}>Dining &amp; Payment</h3>
            <form onSubmit={handlePlaceOrder}>
              <div className="form-group">
                <label className="form-label">Select Table (Dine-in) or Takeaway</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setTableId('')}
                    className={`btn btn-sm ${tableId === '' ? 'btn-primary' : 'btn-outline'}`}
                  >
                    Takeaway
                  </button>
                  {tables.map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setTableId(String(t.id))}
                      className={`btn btn-sm ${tableId === String(t.id) ? 'btn-primary' : 'btn-outline'}`}
                    >
                      <Armchair size={14} /> T{t.table_number} ({t.seating_capacity}p)
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Payment Method</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {PAYMENT_OPTIONS.map(({ value, label, icon: Icon }) => (
                    <button
                      type="button"
                      key={value}
                      onClick={() => setPaymentMethod(value)}
                      className={`btn btn-sm ${paymentMethod === value ? 'btn-primary' : 'btn-outline'}`}
                      style={{ flexDirection: 'column', padding: '12px 8px', height: 'auto' }}
                    >
                      <Icon size={18} />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Special Notes</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Allergies, spice level, extra sauce..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                {submitting ? 'Placing Order...' : `Confirm Order ($${Number(cart.total_price).toFixed(2)})`}
              </button>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: '16px' }}>Order Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {cart.items.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.94rem' }}>
                  <span>
                    {item.quantity}x {item.food_name}
                  </span>
                  <strong>${Number(item.subtotal).toFixed(2)}</strong>
                </div>
              ))}
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 700, color: 'var(--mocha)' }}>
                <span>Total</span>
                <span>${Number(cart.total_price).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
