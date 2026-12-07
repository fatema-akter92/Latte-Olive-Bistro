import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShoppingBag, Clock, Flame } from 'lucide-react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [ordering, setOrdering] = useState('');
  const [toast, setToast] = useState('');
  const { addToCart } = useCart();
  const { user } = useAuth();

  const selectedCategory = searchParams.get('category') || '';

  useEffect(() => {
    api.get('/categories/').then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (selectedCategory) params.category = selectedCategory;
    if (search.trim()) params.search = search.trim();
    if (ordering) params.ordering = ordering;
    api
      .get('/foods/', { params })
      .then((res) => setFoods(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedCategory, search, ordering]);

  const handleAdd = async (id, name) => {
    if (!user) {
      setToast('Please log in to add items to your cart.');
      return;
    }
    try {
      await addToCart(id, 1);
      setToast(`Added "${name}" to your cart!`);
      setTimeout(() => setToast(''), 2500);
    } catch (err) {
      setToast(err.response?.data?.detail || 'Could not add item.');
    }
  };

  return (
    <div className="container page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '22px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem' }}>Our Menu</h1>
          <p style={{ color: 'var(--muted)' }}>
            Showing {foods.length} freshly prepared dishes available for dine-in or takeaway.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', minWidth: '240px' }}>
            <Search size={17} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--muted)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '38px' }}
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-control"
            style={{ width: 'auto', minWidth: '170px' }}
            value={ordering}
            onChange={(e) => setOrdering(e.target.value)}
          >
            <option value="">Sort: Default</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '28px' }}>
        <button
          onClick={() => setSearchParams({})}
          className={`btn btn-sm ${!selectedCategory ? 'btn-primary' : 'btn-outline'}`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSearchParams({ category: cat.id })}
            className={`btn btn-sm ${String(selectedCategory) === String(cat.id) ? 'btn-primary' : 'btn-outline'}`}
          >
            {cat.name} ({cat.food_count})
          </button>
        ))}
      </div>

      {toast && <div className="alert alert-success">{toast}</div>}

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading menu...</p>
      ) : foods.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '48px' }}>
            <h3>No dishes found</h3>
            <p style={{ color: 'var(--muted)' }}>Try clearing your search or selecting another category.</p>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {foods.map((item) => (
            <div key={item.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
              <Link to={`/menu/${item.id}`}>
                <img
                  src={item.display_image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80'}
                  alt={item.name}
                  style={{ width: '100%', height: '205px', objectFit: 'cover' }}
                />
              </Link>
              <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
                  <Link to={`/menu/${item.id}`}>
                    <h3 style={{ fontSize: '1.12rem' }}>{item.name}</h3>
                  </Link>
                  <span style={{ fontWeight: 700, color: 'var(--latte)', fontSize: '1.08rem' }}>
                    ${Number(item.price).toFixed(2)}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-olive">{item.category_name}</span>
                  <span className="badge badge-sand" style={{ gap: '4px' }}>
                    <Clock size={11} /> {item.prep_time || '15-20 mins'}
                  </span>
                  <span className="badge badge-latte" style={{ gap: '4px' }}>
                    <Flame size={11} /> {item.spice_level || 'Mild'}
                  </span>
                </div>
                <p style={{ color: 'var(--muted)', fontSize: '0.88rem', flex: 1, marginBottom: '16px' }}>
                  {item.description}
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => handleAdd(item.id, item.name)} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    <ShoppingBag size={15} /> Add to Cart
                  </button>
                  <Link to={`/menu/${item.id}`} className="btn btn-outline btn-sm">
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
