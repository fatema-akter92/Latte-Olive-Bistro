import { useEffect, useState } from 'react';
import { Trash2, Plus, Armchair, Pencil, X } from 'lucide-react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function TableManagement() {
  const [tables, setTables] = useState([]);
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState(4);
  const [editing, setEditing] = useState(null);

  const load = () => {
    api.get('/tables/').then((res) => setTables(res.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/tables/', { table_number: Number(tableNumber), seating_capacity: Number(capacity) });
    setTableNumber('');
    load();
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    await api.put(`/tables/${editing.id}/`, {
      table_number: Number(editing.table_number),
      seating_capacity: Number(editing.seating_capacity),
      status: editing.status,
    });
    setEditing(null);
    load();
  };

  const handleStatusChange = async (id, status) => {
    await api.patch(`/tables/${id}/`, { status });
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this table?')) return;
    await api.delete(`/tables/${id}/`);
    load();
  };

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '20px' }}>Restaurant Table Management</h1>

      {/* Visual Floor Plan Grid */}
      <div className="grid-4" style={{ marginBottom: '26px' }}>
        {tables.map((t) => (
          <div key={t.id} className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Armchair size={18} color="#A67C52" />
                <strong>Table {t.table_number}</strong>
              </div>
              <StatusBadge status={t.status} />
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: '12px' }}>
              Capacity: {t.seating_capacity} seats
            </p>
            <div style={{ display: 'flex', gap: '6px' }}>
              <select
                className="form-control"
                style={{ padding: '5px 8px', fontSize: '0.82rem' }}
                value={t.status}
                onChange={(e) => handleStatusChange(t.id, e.target.value)}
              >
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Occupied">Occupied</option>
              </select>
              <button onClick={() => setEditing({ ...t })} className="btn btn-outline btn-sm">
                <Pencil size={14} />
              </button>
              <button onClick={() => handleDelete(t.id)} className="btn btn-danger btn-sm">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Table Form */}
      <div className="card" style={{ maxWidth: '420px' }}>
        <div className="card-body">
          <h3 style={{ marginBottom: '14px' }}>Add New Table</h3>
          <form onSubmit={handleCreate}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Table Number</label>
                <input type="number" min="1" className="form-control" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Seats</label>
                <input type="number" min="1" className="form-control" value={capacity} onChange={(e) => setCapacity(e.target.value)} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Add Table
            </button>
          </form>
        </div>
      </div>

      {editing && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3>Edit Table {editing.table_number}</h3>
                <button onClick={() => setEditing(null)} className="btn btn-outline btn-sm"><X size={15} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Table Number</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      value={editing.table_number}
                      onChange={(e) => setEditing({ ...editing, table_number: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Seating Capacity</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      value={editing.seating_capacity}
                      onChange={(e) => setEditing({ ...editing, seating_capacity: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-control" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Occupied">Occupied</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">Save Table</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
