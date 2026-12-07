import { useEffect, useState } from 'react';
import { Trash2, Plus, Pencil, X } from 'lucide-react';
import api from '../../api/axios';

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    api.get('/categories/').then((res) => setCategories(res.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/categories/', { name, description });
      setName('');
      setDescription('');
      load();
    } catch (err) {
      setError(err.response?.data?.name?.[0] || 'Could not create category.');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    await api.put(`/categories/${editing.id}/`, {
      name: editing.name,
      description: editing.description,
    });
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category and its items?')) return;
    await api.delete(`/categories/${id}/`);
    load();
  };

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '20px' }}>Category Management</h1>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: '14px' }}>Add Category</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Category Name</label>
                <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows="2" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary">
                <Plus size={16} /> Create Category
              </button>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Items</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.name}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{c.description}</div>
                    </td>
                    <td><span className="badge badge-olive">{c.food_count}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button onClick={() => setEditing({ ...c })} className="btn btn-outline btn-sm">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => handleDelete(c.id)} className="btn btn-danger btn-sm">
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
      </div>

      {editing && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3>Edit Category</h3>
                <button onClick={() => setEditing(null)} className="btn btn-outline btn-sm"><X size={15} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input className="form-control" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows="2" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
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
