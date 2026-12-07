import { useEffect, useState } from 'react';
import { DollarSign, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import api from '../../api/axios';

export default function SalesReport() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading sales report...</p>;
  if (!data) return <div className="alert alert-error">Could not load sales report.</div>;

  const maxCatRev = Math.max(1, ...(data.sales_by_category || []).map((c) => Number(c.revenue)));

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Sales Report</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '24px' }}>
        Revenue breakdown by category, payment method, and top-selling dishes (excluding cancelled orders).
      </p>

      <div className="grid-4" style={{ marginBottom: '26px' }}>
        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem', fontWeight: 600 }}>Net Sales</span>
              <DollarSign size={18} color="#A67C52" />
            </div>
            <div style={{ fontSize: '1.7rem', fontWeight: 700, marginTop: '6px' }}>
              ${Number(data.total_sales).toFixed(2)}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem', fontWeight: 600 }}>Total Orders</span>
              <TrendingUp size={18} color="#4A3728" />
            </div>
            <div style={{ fontSize: '1.7rem', fontWeight: 700, marginTop: '6px' }}>{data.total_orders}</div>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem', fontWeight: 600 }}>Completed</span>
              <CheckCircle size={18} color="#6F7F5F" />
            </div>
            <div style={{ fontSize: '1.7rem', fontWeight: 700, marginTop: '6px', color: 'var(--olive)' }}>
              {data.completed_orders}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem', fontWeight: 600 }}>Cancelled</span>
              <XCircle size={18} color="#C24B42" />
            </div>
            <div style={{ fontSize: '1.7rem', fontWeight: 700, marginTop: '6px', color: 'var(--danger)' }}>
              {data.cancelled_orders}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '26px' }}>
        {/* Sales by Category */}
        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: '16px' }}>Revenue by Category</h3>
            {(data.sales_by_category || []).length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>No sales data yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {data.sales_by_category.map((c) => (
                  <div key={c.category_name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '4px' }}>
                      <strong>{c.category_name}</strong>
                      <span>${Number(c.revenue).toFixed(2)} ({c.items_sold} sold)</span>
                    </div>
                    <div style={{ background: 'var(--oat)', height: '12px', borderRadius: '999px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${(Number(c.revenue) / maxCatRev) * 100}%`,
                          background: 'var(--latte)',
                          height: '100%',
                          borderRadius: '999px',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Paid Revenue by Payment Method */}
        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: '16px' }}>Collected Payments by Method</h3>
            {(data.payment_by_method || []).length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>No completed payments yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Method</th>
                      <th>Transactions</th>
                      <th>Total Collected</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.payment_by_method.map((pm) => (
                      <tr key={pm.payment_method}>
                        <td><strong>{pm.payment_method}</strong></td>
                        <td>{pm.count}</td>
                        <td style={{ fontWeight: 700 }}>${Number(pm.total).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Selling Dishes */}
      <div className="card">
        <div className="card-body">
          <h3 style={{ marginBottom: '16px' }}>Top-Selling Dishes</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Quantity Sold</th>
                  <th>Total Revenue</th>
                </tr>
              </thead>
              <tbody>
                {(data.top_selling_items || []).map((item) => (
                  <tr key={item.food_name}>
                    <td><strong>{item.food_name}</strong></td>
                    <td>{item.quantity_sold}</td>
                    <td style={{ fontWeight: 700 }}>${Number(item.revenue).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
