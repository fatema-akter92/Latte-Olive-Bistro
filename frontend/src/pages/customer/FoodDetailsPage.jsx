import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Clock, Flame, ShieldCheck, Plus, Minus } from 'lucide-react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function FoodDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [food, setFood] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setFood(null);
    setQuantity(1);
    setSuccess('');
    setError('');
    api
      .get(`/foods/${id}/`)
      .then((res) => {
        setFood(res.data);
        return api.get('/foods/', { params: { category: res.data.category } });
      })
      .then((relRes) => {
        setRelated(relRes.data.filter((item) => String(item.id) !== String(id)).slice(0, 3));
      })
      .catch(() => setError('Food item not found.'));
  }, [id]);

  const handleAdd = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addToCart(food.id, quantity);
      setSuccess(`Added ${quantity}x "${food.name}" to your cart!`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not add item.');
    }
  };

  if (error) {
    return (
      <div className="container page-wrapper">
        <div className="alert alert-error">{error}</div>
        <Link to="/menu" className="btn btn-outline">Back to Menu</Link>
      </div>
    );
  }

  if (!food) {
    return <div className="container page-wrapper">Loading dish details...</div>;
  }

  return (
    <div className="container page-wrapper">
      <Link to="/menu" className="btn btn-outline btn-sm" style={{ marginBottom: '22px' }}>
        <ArrowLeft size={15} /> Back to Menu
      </Link>

      {success && (
        <div className="alert alert-success" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{success}</span>
          <Link to="/cart" className="btn btn-secondary btn-sm">View Cart &rarr;</Link>
        </div>
      )}

      {/* Main Dish Showcase */}
      <div className="card" style={{ marginBottom: '48px' }}>
        <div className="grid-2" style={{ gap: 0 }}>
          <div style={{ position: 'relative', minHeight: '380px', background: 'var(--oat)' }}>
            <img
              src={food.display_image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80'}
              alt={food.name}
              style={{ width: '100%', height: '100%', minHeight: '380px', maxHeight: '480px', objectFit: 'cover' }}
            />
          </div>

          <div className="card-body" style={{ padding: '38px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
              <span className="badge badge-olive">{food.category_name}</span>
              <span className={`badge ${food.is_available ? 'badge-latte' : 'badge-danger'}`}>
                {food.is_available ? 'Available Now' : 'Currently Unavailable'}
              </span>
            </div>

            <h1 style={{ fontSize: '2.25rem', lineHeight: 1.2, marginBottom: '10px' }}>{food.name}</h1>

            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--latte)', marginBottom: '18px' }}>
              ${Number(food.price).toFixed(2)}
            </div>

            <p style={{ color: 'var(--muted)', marginBottom: '20px', fontSize: '1.02rem', lineHeight: 1.7 }}>
              {food.description}
            </p>

            {/* Food Authenticity & Chef's Details */}
            <div
              style={{
                background: 'var(--cream)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                padding: '14px 16px',
                marginBottom: '20px',
                fontSize: '0.88rem',
              }}
            >
              <strong style={{ color: 'var(--mocha)', display: 'block', marginBottom: '6px' }}>
                Culinary Authenticity &amp; Kitchen Promise
              </strong>
              <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                Prepared fresh to order using authentic {food.category_name} recipes, hand-picked spices, cold-pressed oils, and zero artificial preservatives. Served hot for dine-in or sealed fresh for takeaway.
              </p>
            </div>

            {/* Culinary Metadata */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '10px',
                padding: '14px',
                background: 'var(--oat)',
                borderRadius: '12px',
                marginBottom: '24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
                <Clock size={16} color="#A67C52" />
                <div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Prep Time</div>
                  <strong>{food.prep_time || '15-20 mins'}</strong>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
                <Flame size={16} color="#A67C52" />
                <div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Spice Level</div>
                  <strong>{food.spice_level || 'Mild'}</strong>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
                <ShieldCheck size={16} color="#6F7F5F" />
                <div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Quality</div>
                  <strong>Freshly Made</strong>
                </div>
              </div>
            </div>

            {/* Stepper + Add to Cart */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  border: '1.5px solid var(--sandstone)',
                  borderRadius: '10px',
                  background: 'var(--cream)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="btn btn-sm"
                  style={{ background: 'transparent', color: 'var(--mocha)' }}
                >
                  <Minus size={15} />
                </button>
                <span style={{ padding: '0 14px', fontWeight: 700 }}>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="btn btn-sm"
                  style={{ background: 'transparent', color: 'var(--mocha)' }}
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                onClick={handleAdd}
                className="btn btn-primary"
                style={{ flex: 1, minWidth: '180px', padding: '12px 24px' }}
                disabled={!food.is_available}
              >
                <ShoppingBag size={18} />
                {food.is_available
                  ? `Add to Cart • $${(Number(food.price) * quantity).toFixed(2)}`
                  : 'Currently Unavailable'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Dishes */}
      {related.length > 0 && (
        <div>
          <h2 style={{ marginBottom: '18px' }}>More from {food.category_name}</h2>
          <div className="grid-3">
            {related.map((item) => (
              <Link to={`/menu/${item.id}`} key={item.id} className="card card-hover">
                <img
                  src={item.display_image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80'}
                  alt={item.name}
                  style={{ width: '100%', height: '175px', objectFit: 'cover' }}
                />
                <div className="card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.05rem' }}>{item.name}</h3>
                    <strong style={{ color: 'var(--latte)' }}>${Number(item.price).toFixed(2)}</strong>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
