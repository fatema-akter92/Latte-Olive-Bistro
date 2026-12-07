import { useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const load = () => {
    api.get('/orders/').then((res) => setOrders(res.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    await api.patch(`/orders/${id}/status/`, { status });
    load();
  };

  const filtered = filterStatus ? orders.filter((o) => o.status === filterStatus) : orders;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '2rem' }}>Order Management</h1>
        <select
          className="form-control"
          style={{ width: 'auto', minWidth: '180px' }}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Table</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.order_number}</strong></td>
                  <td>{o.customer_name}</td>
                  <td>{o.table_number ? `Table ${o.table_number}` : 'Takeaway'}</td>
                  <td style={{ fontWeight: 700 }}>${Number(o.total_amount).toFixed(2)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td>
                    <select
                      className="form-control"
                      style={{ padding: '5px 8px', fontSize: '0.84rem' }}
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button onClick={() => setSelectedOrder(o)} className="btn btn-outline btn-sm">
                      <Eye size={14} /> Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3>Order {selectedOrder.order_number}</h3>
                <button onClick={() => setSelectedOrder(null)} className="btn btn-outline btn-sm"><X size={15} /></button>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '14px' }}>
                Customer: <strong>{selectedOrder.customer_name}</strong> ({selectedOrder.customer_email})
              </p>
              <div className="table-wrap" style={{ marginBottom: '14px' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items?.map((i) => (
                      <tr key={i.id}>
                        <td>{i.food_name}</td>
                        <td>{i.quantity}</td>
                        <td>${Number(i.unit_price).toFixed(2)}</td>
                        <td><strong>${Number(i.subtotal).toFixed(2)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem' }}>
                <span>Total Amount</span>
                <span>${Number(selectedOrder.total_amount).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
