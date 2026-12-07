import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Utensils,
  Users,
  ShoppingBag,
  DollarSign,
  Calendar,
  Armchair,
  CreditCard,
  Plus,
  BarChart3,
  TrendingUp,
  Clock,
  Flame,
} from 'lucide-react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [foods, setFoods] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/'),
      api.get('/foods/'),
      api.get('/reservations/'),
    ])
      .then(([dashRes, foodRes, resvRes]) => {
        setStats(dashRes.data);
        setFoods(foodRes.data.slice(0, 6));
        setReservations(resvRes.data.slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (!stats) return <div className="alert alert-error">Could not load dashboard statistics.</div>;

  const cards = [
    { label: 'Total Sales', value: `$${Number(stats.total_sales).toFixed(2)}`, icon: DollarSign, color: '#A67C52' },
    { label: "Today's Revenue", value: `$${Number(stats.today_revenue || 0).toFixed(2)}`, icon: TrendingUp, color: '#6F7F5F' },
    { label: 'Total Orders', value: stats.total_orders, icon: ShoppingBag, color: '#4A3728' },
    { label: "Today's Orders", value: stats.today_orders, icon: Calendar, color: '#A67C52' },
    { label: 'Pending Payments', value: stats.pending_payments ?? 0, icon: CreditCard, color: '#C98A2C' },
    {
      label: 'Available Tables',
      value: `${stats.table_summary?.Available ?? 0} / ${stats.table_summary?.Total ?? 0}`,
      icon: Armchair,
      color: '#6F7F5F',
    },
    { label: 'Menu Dishes', value: `${stats.total_food_items} (${stats.total_categories} cats)`, icon: Utensils, color: '#A67C52' },
    { label: 'Customers', value: stats.total_customers, icon: Users, color: '#4A3728' },
  ];

  const maxStatusCount = Math.max(1, ...(stats.status_breakdown || []).map((s) => s.count));
  const maxCatRev = Math.max(1, ...(stats.sales_by_category || []).map((c) => Number(c.revenue)));

  return (
    <div>
      {/* Header & Quick Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '4px' }}>Restaurant Operations Dashboard</h1>
          <p style={{ color: 'var(--muted)' }}>
            Complete overview of sales, kitchen orders, menu highlights, table occupancy, and special reservations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/admin/foods" className="btn btn-outline btn-sm">
            <Plus size={15} /> Add Dish
          </Link>
          <Link to="/admin/reservations" className="btn btn-outline btn-sm">
            <Armchair size={15} /> Reservations
          </Link>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">
            <ShoppingBag size={15} /> Manage Orders
          </Link>
          <Link to="/admin/reports" className="btn btn-primary btn-sm">
            <BarChart3 size={15} /> Sales Report
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid-4" style={{ marginBottom: '26px' }}>
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 600 }}>{label}</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 700, color: 'var(--mocha)', marginTop: '4px' }}>{value}</div>
              </div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: 'var(--oat)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={21} color={color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row: Orders Pipeline + Revenue by Category */}
      <div className="grid-2" style={{ marginBottom: '26px' }}>
        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: '16px' }}>Orders Pipeline by Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(stats.status_breakdown || []).map((item) => (
                <div key={item.status} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '100px', fontWeight: 600, fontSize: '0.86rem' }}>{item.status}</div>
                  <div style={{ flex: 1, background: 'var(--oat)', borderRadius: '999px', height: '13px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${(item.count / maxStatusCount) * 100}%`,
                        background: item.status === 'Cancelled' ? 'var(--danger)' : 'var(--latte)',
                        height: '100%',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                  <div style={{ width: '30px', textAlign: 'right', fontWeight: 700 }}>{item.count}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3>Revenue by Food Category</h3>
              <Link to="/admin/reports" style={{ fontSize: '0.84rem', color: 'var(--latte)', fontWeight: 600 }}>Full Report &rarr;</Link>
            </div>
            {(stats.sales_by_category || []).length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>No category sales recorded yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {stats.sales_by_category.slice(0, 5).map((cat) => (
                  <div key={cat.category_name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '4px' }}>
                      <strong>{cat.category_name}</strong>
                      <span>${Number(cat.revenue).toFixed(2)} ({cat.items_sold} sold)</span>
                    </div>
                    <div style={{ background: 'var(--oat)', borderRadius: '999px', height: '11px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${(Number(cat.revenue) / maxCatRev) * 100}%`,
                          background: 'var(--olive)',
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
      </div>

      {/* Table Occupancy & Top Selling Dishes */}
      <div className="grid-2" style={{ marginBottom: '26px' }}>
        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3>Live Table Occupancy</h3>
              <Link to="/admin/tables" style={{ fontSize: '0.84rem', color: 'var(--latte)', fontWeight: 600 }}>Manage Tables &rarr;</Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              <div style={{ background: 'var(--olive-light)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#3D4A32' }}>{stats.table_summary?.Available ?? 0}</div>
                <div style={{ fontSize: '0.82rem', color: '#4A5A3C', fontWeight: 600 }}>Available</div>
              </div>
              <div style={{ background: '#FEF3C7', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#92400E' }}>{stats.table_summary?.Reserved ?? 0}</div>
                <div style={{ fontSize: '0.82rem', color: '#92400E', fontWeight: 600 }}>Reserved</div>
              </div>
              <div style={{ background: '#F5EBE0', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#8A5E36' }}>{stats.table_summary?.Occupied ?? 0}</div>
                <div style={{ fontSize: '0.82rem', color: '#8A5E36', fontWeight: 600 }}>Occupied</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: '14px' }}>Top-Selling Dishes</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(stats.top_selling_items || []).slice(0, 4).map((dish) => (
                <div key={dish.food_name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
                  <span><strong>{dish.food_name}</strong></span>
                  <span style={{ color: 'var(--latte)', fontWeight: 700 }}>{dish.quantity_sold} sold • ${Number(dish.revenue).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Menu Highlights & Food Showcase Section */}
      <div className="card" style={{ marginBottom: '26px' }}>
        <div className="card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3>Menu Highlights &amp; Kitchen Items</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>Quick overview of dishes currently on the restaurant menu.</p>
            </div>
            <Link to="/admin/foods" className="btn btn-outline btn-sm">Manage All {stats.total_food_items} Dishes &rarr;</Link>
          </div>
          <div className="grid-3">
            {foods.map((f) => (
              <div key={f.id} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '12px', background: 'var(--cream)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                <img
                  src={f.display_image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=200&q=80'}
                  alt={f.name}
                  style={{ width: '64px', height: '64px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {f.name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '4px' }}>
                    {f.category_name} • <strong style={{ color: 'var(--latte)' }}>${Number(f.price).toFixed(2)}</strong>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', fontSize: '0.72rem', color: 'var(--muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}><Clock size={11} /> {f.prep_time}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}><Flame size={11} /> {f.spice_level}</span>
                    <StatusBadge status={f.is_available ? 'Available' : 'Cancelled'} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Special Day & Table Reservations */}
      <div className="card" style={{ marginBottom: '26px' }}>
        <div className="card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3>Recent Table Reservations &amp; Special Events</h3>
            <Link to="/admin/reservations" style={{ fontSize: '0.88rem', color: 'var(--latte)', fontWeight: 600 }}>Manage Reservations &rarr;</Link>
          </div>
          {reservations.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No table reservations yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Guest</th>
                    <th>Table &amp; Zone</th>
                    <th>Date &amp; Time</th>
                    <th>Occasion &amp; Theme</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.reservation_code}</strong></td>
                      <td>{r.guest_name} ({r.guests_count}p)</td>
                      <td>Table {r.table_number} ({r.zone_name})</td>
                      <td>{r.reservation_date} • {r.reservation_time}</td>
                      <td><strong>{r.occasion}</strong> — {r.decoration_theme}</td>
                      <td><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div className="card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3>Recent Orders</h3>
            <Link to="/admin/orders" style={{ fontSize: '0.88rem', color: 'var(--latte)', fontWeight: 600 }}>View all orders &rarr;</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Table</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.order_number}</strong></td>
                    <td>{o.customer_name}</td>
                    <td>{o.table_number ? `Table ${o.table_number}` : 'Takeaway'}</td>
                    <td style={{ fontWeight: 700 }}>${Number(o.total_amount).toFixed(2)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td>{o.payment ? <StatusBadge status={o.payment.payment_status} /> : '-'}</td>
                    <td>{new Date(o.created_at).toLocaleString()}</td>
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
