import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShoppingBag } from 'lucide-react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import StatusBadge from '../../components/StatusBadge';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { cartCount } = useCart();

  useEffect(() => {
    api
      .get('/orders/')
      .then((res) => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '22px' }}>
        <div>
          <h1 style={{ fontSize: '2.1rem' }}>My Orders</h1>
          <p style={{ color: 'var(--muted)' }}>Track your active orders and view past bills.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {cartCount > 0 && (
            <Link to="/checkout" className="btn btn-secondary">
              <ShoppingBag size={16} /> Place Order from Cart ({cartCount})
            </Link>
          )}
          <Link to="/menu" className="btn btn-primary">
            <Plus size={16} /> Place New Order
          </Link>
        </div>
      </div>

      {loading ? (
        <p>Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '48px' }}>
            <h3>No orders yet</h3>
            <p style={{ color: 'var(--muted)', marginBottom: '16px' }}>Place your first order from our menu.</p>
            <Link to="/menu" className="btn btn-primary">Explore Menu</Link>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Date</th>
                  <th>Table</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Order Status</th>
                  <th>Payment</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.order_number}</strong></td>
                    <td>{new Date(order.created_at).toLocaleString()}</td>
                    <td>{order.table_number ? `Table ${order.table_number}` : 'Takeaway'}</td>
                    <td>{order.items?.length || 0} items</td>
                    <td style={{ fontWeight: 700 }}>${Number(order.total_amount).toFixed(2)}</td>
                    <td><StatusBadge status={order.status} /></td>
                    <td>
                      {order.payment ? <StatusBadge status={order.payment.payment_status} /> : '-'}
                    </td>
                    <td>
                      <Link to={`/orders/${order.id}`} className="btn btn-outline btn-sm">
                        View Bill &amp; Track
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
