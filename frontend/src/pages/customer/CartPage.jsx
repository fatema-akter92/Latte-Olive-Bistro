import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import api from '../../api/axios';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, fetchCart, loading } = useCart();
  const navigate = useNavigate();

  const items = cart.items || [];

  const handleClearCart = async () => {
    if (!window.confirm('Clear all items from your cart?')) return;
    await api.delete('/cart/clear/');
    await fetchCart();
  };

  return (
    <div className="container page-wrapper" style={{ maxWidth: '920px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
        <h1 style={{ fontSize: '2.1rem' }}>Shopping Cart</h1>
        {items.length > 0 && (
          <button onClick={handleClearCart} className="btn btn-outline btn-sm">
            <Trash2 size={14} /> Clear Cart
          </button>
        )}
      </div>

      {loading ? (
        <p>Loading cart...</p>
      ) : items.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '56px 24px' }}>
            <ShoppingBag size={44} color="#A67C52" style={{ marginBottom: '14px' }} />
            <h3 style={{ marginBottom: '8px' }}>Your cart is empty</h3>
            <p style={{ color: 'var(--muted)', marginBottom: '20px' }}>
              Explore our 24+ dishes and add your favorites.
            </p>
            <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Unit Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={item.food_image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=200&q=80'}
                          alt={item.food_name}
                          style={{ width: '54px', height: '54px', borderRadius: '10px', objectFit: 'cover' }}
                        />
                        <strong>{item.food_name}</strong>
                      </div>
                    </td>
                    <td>${Number(item.food_price).toFixed(2)}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="btn btn-outline btn-sm"
                          style={{ padding: '4px 8px' }}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="btn btn-outline btn-sm"
                          style={{ padding: '4px 8px' }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--mocha)' }}>
                      ${Number(item.subtotal).toFixed(2)}
                    </td>
                    <td>
                      <button onClick={() => removeItem(item.id)} className="btn btn-danger btn-sm">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            className="card-body"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              borderTop: '1px solid var(--border)',
              background: 'var(--oat)',
            }}
          >
            <div>
              <span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Total Amount (Backend Calculated)</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--mocha)' }}>
                ${Number(cart.total_price).toFixed(2)}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/menu" className="btn btn-outline">Add More Items</Link>
              <button onClick={() => navigate('/checkout')} className="btn btn-primary" style={{ padding: '12px 26px' }}>
                Proceed to Checkout <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
