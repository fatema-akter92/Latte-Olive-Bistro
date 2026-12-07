import { useEffect, useState } from 'react';
import { Trash2, Plus, Pencil, X } from 'lucide-react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function FoodManagement() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    image_url: '',
    prep_time: '15-20 mins',
    spice_level: 'Mild',
    is_available: true,
  });

  const load = () => {
    api.get('/foods/').then((res) => setFoods(res.data)).catch(() => {});
    api.get('/categories/').then((res) => {
      setCategories(res.data);
      if (res.data.length && !form.category) {
        setForm((f) => ({ ...f, category: res.data[0].id }));
      }
    });
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/foods/', form);
    setForm({ ...form, name: '', description: '', price: '', image_url: '', prep_time: '15-20 mins', spice_level: 'Mild' });
    load();
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    await api.put(`/foods/${editing.id}/`, {
      name: editing.name,
      description: editing.description,
      category: editing.category,
      price: editing.price,
      image_url: editing.image_url,
      prep_time: editing.prep_time,
      spice_level: editing.spice_level,
      is_available: editing.is_available,
    });
    setEditing(null);
    load();
  };

  const toggleAvailability = async (food) => {
    await api.patch(`/foods/${food.id}/`, { is_available: !food.is_available });
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this food item?')) return;
    await api.delete(`/foods/${id}/`);
    load();
  };

  const filteredFoods = foods.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.category_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '2rem' }}>Food Menu Management</h1>
        <input
          className="form-control"
          style={{ maxWidth: '260px' }}
          placeholder="Search dishes or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-body">
          <h3 style={{ marginBottom: '14px' }}>Add New Dish</h3>
          <form onSubmit={handleCreate}>
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">Food Name</label>
                <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price ($)</label>
                <input type="number" step="0.01" min="0.01" className="form-control" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input className="form-control" placeholder="https://..." value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Prep Time</label>
                <input className="form-control" value={form.prep_time} onChange={(e) => setForm({ ...form, prep_time: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Spice Level</label>
                <select className="form-control" value={form.spice_level} onChange={(e) => setForm({ ...form, spice_level: e.target.value })}>
                  <option value="None">None</option>
                  <option value="Mild">Mild</option>
                  <option value="Medium">Medium</option>
                  <option value="Spicy">Spicy</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Add Food Item
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Dish</th>
                <th>Category</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFoods.map((f) => (
                <tr key={f.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img
                        src={f.display_image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=120&q=80'}
                        alt={f.name}
                        style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }}
                      />
                      <strong>{f.name}</strong>
                    </div>
                  </td>
                  <td>{f.category_name}</td>
                  <td>${Number(f.price).toFixed(2)}</td>
                  <td>
                    <button onClick={() => toggleAvailability(f)} className="btn btn-sm" style={{ padding: 0, background: 'none' }}>
                      <StatusBadge status={f.is_available ? 'Available' : 'Cancelled'} />
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => setEditing({ ...f })} className="btn btn-outline btn-sm">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDelete(f.id)} className="btn btn-danger btn-sm">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3>Edit Dish</h3>
                <button onClick={() => setEditing(null)} className="btn btn-outline btn-sm"><X size={15} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input className="form-control" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-control" value={editing.category} onChange={(e) => setEditing({ ...editing, category: Number(e.target.value) })}>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price ($)</label>
                    <input type="number" step="0.01" className="form-control" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows="2" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Image URL</label>
                  <input className="form-control" value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} />
                </div>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
