import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Clock, Armchair, Award, MapPin, PartyPopper, Heart } from 'lucide-react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [availableTables, setAvailableTables] = useState(0);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [toast, setToast] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/foods/'),
      api.get('/categories/'),
      api.get('/tables/'),
    ])
      .then(([foodRes, catRes, tblRes]) => {
        setFeatured(foodRes.data.slice(0, 9));
        setCategories(catRes.data);
        setAvailableTables(tblRes.data.filter((t) => t.status === 'Available').length);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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
    <div>
      {/* Lightish Brown & Warm Oat Hero */}
      <section
        style={{
          background: 'linear-gradient(135deg, #FAF7F2 0%, #F1E6D6 55%, #E6D3BC 100%)',
          padding: '68px 0',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '40px',
            alignItems: 'center',
          }}
        >
          <div>
            <span className="badge badge-latte" style={{ marginBottom: '14px' }}>
              <Sparkles size={14} style={{ marginRight: 6 }} /> Warm Artisan Kitchen &amp; Bistro
            </span>
            <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3.3rem)', lineHeight: 1.15, marginBottom: '16px' }}>
              Freshly Crafted Meals, Warm Hospitality.
            </h1>
            <p style={{ fontSize: '1.05rem', color: 'var(--muted)', maxWidth: '520px', marginBottom: '26px' }}>
              From wood-fired sourdough pizzas and dry-aged brioche burgers to aromatic saffron platters — browse our 24+ chef-curated dishes and order effortlessly.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/menu" className="btn btn-primary" style={{ padding: '13px 26px', fontSize: '1rem' }}>
                Explore Full Menu <ArrowRight size={18} />
              </Link>
              {!user ? (
                <Link to="/register" className="btn btn-outline" style={{ padding: '13px 24px' }}>
                  Create Account
                </Link>
              ) : (
                <Link to="/orders" className="btn btn-outline" style={{ padding: '13px 24px' }}>
                  Track My Orders
                </Link>
              )}
            </div>
          </div>

          <div className="card" style={{ padding: '28px', background: 'rgba(255,255,255,0.88)' }}>
            <h3 style={{ marginBottom: '18px', fontSize: '1.3rem' }}>Today at Latte &amp; Olive</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span className="badge badge-olive" style={{ padding: '10px', borderRadius: '12px' }}>
                  <Armchair size={20} />
                </span>
                <div>
                  <strong>{availableTables} Tables Currently Available</strong>
                  <p style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>Select your table directly during checkout.</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span className="badge badge-latte" style={{ padding: '10px', borderRadius: '12px' }}>
                  <Clock size={20} />
                </span>
                <div>
                  <strong>Open Daily • 10:00 AM – 11:00 PM</strong>
                  <p style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>Real-time order tracking from kitchen to table.</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span className="badge badge-sand" style={{ padding: '10px', borderRadius: '12px' }}>
                  <Award size={20} />
                </span>
                <div>
                  <strong>{categories.length} Culinary Categories</strong>
                  <p style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>Cash, Card &amp; Mobile Banking accepted.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container page-wrapper">
        {toast && <div className="alert alert-success">{toast}</div>}

        {/* Categories */}
        <div style={{ marginBottom: '52px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '20px' }}>
            <h2>Explore Categories</h2>
            <Link to="/menu" style={{ color: 'var(--latte)', fontWeight: 600 }}>See full menu &rarr;</Link>
          </div>
          {loading ? (
            <div className="card">
              <div className="card-body" style={{ textAlign: 'center', color: 'var(--muted)' }}>
                Loading fresh menu &amp; categories from kitchen server...
              </div>
            </div>
          ) : (
            <div className="grid-4">
              {categories.map((cat) => (
                <Link to={`/menu?category=${cat.id}`} key={cat.id} className="card card-hover">
                  <div className="card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <h3 style={{ fontSize: '1.05rem' }}>{cat.name}</h3>
                      <span className="badge badge-olive">{cat.food_count}</span>
                    </div>
                    <p style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>{cat.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Chef's Featured Dishes */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '20px' }}>
            <h2>Chef&apos;s Featured Dishes</h2>
            <Link to="/menu" style={{ color: 'var(--latte)', fontWeight: 600 }}>View all dishes &rarr;</Link>
          </div>
          <div className="grid-3">
            {featured.map((item) => (
              <div key={item.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
                <img
                  src={item.display_image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80'}
                  alt={item.name}
                  style={{ width: '100%', height: '205px', objectFit: 'cover' }}
                />
                <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '1.12rem' }}>{item.name}</h3>
                    <span style={{ fontWeight: 700, color: 'var(--latte)', fontSize: '1.08rem' }}>
                      ${Number(item.price).toFixed(2)}
                    </span>
                  </div>
                  <span className="badge badge-sand" style={{ alignSelf: 'flex-start', marginBottom: '10px' }}>
                    {item.category_name}
                  </span>
                  <p style={{ color: 'var(--muted)', fontSize: '0.88rem', flex: 1, marginBottom: '16px' }}>
                    {item.description}
                  </p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => handleAdd(item.id, item.name)} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                      Add to Cart
                    </button>
                    <Link to={`/menu/${item.id}`} className="btn btn-outline btn-sm">
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Aesthetic Special Occasions & Ambiance Showcase */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h2>Celebrate Special Moments With Us</h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
                Handcrafted table themes for birthdays, anniversaries, and unforgettable family dinners.
              </p>
            </div>
            <Link to="/reservations" style={{ color: 'var(--latte)', fontWeight: 600 }}>Book a Table &rarr;</Link>
          </div>

          <div className="grid-2">
            <div className="card card-hover" style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', alignItems: 'stretch' }}>
              <img
                src="https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=700&q=80"
                alt="Birthday Table Setup"
                style={{ width: '100%', height: '100%', minHeight: '210px', objectFit: 'cover' }}
              />
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span className="badge badge-latte" style={{ alignSelf: 'flex-start', marginBottom: '10px' }}>
                  <PartyPopper size={13} style={{ marginRight: 5 }} /> Birthday Specials
                </span>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Birthday Balloons &amp; Cake Setup</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.86rem', marginBottom: '14px' }}>
                  Fairy lights, custom cake flavors, welcome mocktails, and priority platter service.
                </p>
                <Link to="/reservations" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                  Explore Birthday Packages
                </Link>
              </div>
            </div>

            <div className="card card-hover" style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', alignItems: 'stretch' }}>
              <img
                src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=700&q=80"
                alt="Anniversary Candlelight"
                style={{ width: '100%', height: '100%', minHeight: '210px', objectFit: 'cover' }}
              />
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span className="badge badge-olive" style={{ alignSelf: 'flex-start', marginBottom: '10px' }}>
                  <Heart size={13} style={{ marginRight: 5 }} /> Anniversary &amp; Date
                </span>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Romantic Rose &amp; Candlelight</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.86rem', marginBottom: '14px' }}>
                  Private velvet booths dressed with fresh roses, brass candlesticks, and sharing desserts.
                </p>
                <Link to="/reservations" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }}>
                  Reserve Candlelight Table
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Location / Info Banner */}
        <div className="card" style={{ background: 'var(--oat)', padding: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <MapPin size={26} color="#A67C52" />
            <div>
              <h3 style={{ fontSize: '1.2rem' }}>Visit Our Bistro</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                42 Olive Grove Avenue • Dine-in, Table Reservation &amp; Takeaway Available
              </p>
            </div>
          </div>
          <Link to="/menu" className="btn btn-primary">Order Now</Link>
        </div>
      </div>
    </div>
  );
}
