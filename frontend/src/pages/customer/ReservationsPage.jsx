import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Armchair,
  PartyPopper,
  Heart,
  Users,
  Briefcase,
  CheckCircle2,
  Sliders,
  Utensils,
  X,
  Eye,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';

const OCCASIONS = [
  'Casual Dining',
  'Birthday',
  'Anniversary',
  'Candlelight Date',
  'Family Gathering',
  'Business Dinner',
];

const THEMES = [
  'Standard Elegant',
  'Birthday Balloons & Cake Setup',
  'Romantic Rose & Candlelight',
  'Royal Golden Table',
  'Minimalist Olive & Linen',
];

const SPECIAL_PACKAGES = [
  {
    id: 'birthday',
    title: 'Birthday Celebration Table',
    occasion: 'Birthday',
    theme: 'Birthday Balloons & Cake Setup',
    badge: 'Most Popular',
    icon: PartyPopper,
    priceNote: 'Complimentary Decor with Dining',
    image:
      'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80',
    shortDesc:
      'Festive pastel & golden balloon arch, fairy lights, personalized Happy Birthday table banner, and a celebratory dessert presentation.',
    includedDecor: [
      'Golden & cream helium balloon bouquet + warm fairy-light centerpiece',
      'Personalized "Happy Birthday" calligraphy table card & confetti',
      'Reserved prime seating in Family Celebration Suite or Olive Terrace',
    ],
    includedFoods: [
      '1 lb House-Made Chocolate Truffle or Caramel Cake (with sparkler candle)',
      'Complimentary Blood Orange & Rosemary Fizz welcome drinks for guests',
      'Recommended Pairing: Truffle Margherita Pizza, Smash Burgers & Crispy Fuchka Platter',
    ],
    customizable: [
      'Choose cake flavor (Chocolate Truffle, Vanilla Berry, or Salted Caramel) & custom name message',
      'Pick balloon palette (Warm Latte & Gold, Rose Blush, or Olive & Cream)',
      'Pre-order a surprise Bangladeshi or Continental platter to arrive on cue',
    ],
  },
  {
    id: 'anniversary',
    title: 'Romantic Anniversary & Candlelight',
    occasion: 'Anniversary',
    theme: 'Romantic Rose & Candlelight',
    badge: 'Couple Favorite',
    icon: Heart,
    priceNote: 'Private Velvet Booth / Corner',
    image:
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80',
    shortDesc:
      'Intimate candlelit table dressed with fresh red roses, linen napkins, soft acoustic ambiance, and gourmet 3-course pairing.',
    includedDecor: [
      'Fresh red & cream rose petal table runner with tall brass candlesticks',
      'Private Velvet Booth or Window Alcove seating for uninterrupted privacy',
      'Custom "Happy Anniversary" keepsake menu card',
    ],
    includedFoods: [
      'Complimentary Artisan Espresso Tiramisu or Crème Brûlée sharing dessert',
      '2x Signature Rose & Blood Orange Sparklers on arrival',
      'Recommended Pairing: Herb-Crusted Salmon, Garlic Prawn Linguine & Mushroom Risotto',
    ],
    customizable: [
      'Choose fresh flower color (Deep Red Roses, White Lilies, or Peach Peonies)',
      'Add a custom couple message or surprise bouquet on the table',
      'Select soft jazz or acoustic instrumental background ambiance',
    ],
  },
  {
    id: 'family',
    title: 'Royal Family & Grand Gathering',
    occasion: 'Family Gathering',
    theme: 'Royal Golden Table',
    badge: '6–10 Guests',
    icon: Users,
    priceNote: 'Banquet Hall Setup',
    image:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
    shortDesc:
      'Spacious banquet table with golden charger plates, floral centerpiece, and priority family-style Bangladeshi & Grill platter service.',
    includedDecor: [
      'Long banquet linen table with warm golden runners & floral centerpiece',
      'Dedicated table host for seamless multi-course family service',
      'Spacious seating in Royal Banquet Table or Grand Celebration Hall',
    ],
    includedFoods: [
      'Complimentary Bogura Shahi Mishti Doi & Mint Borhani pitcher for the table',
      'Garlic Herb Bruschetta & Crispy Beef Shingara starter tray',
      'Recommended Pairing: Old Dhaka Kacchi Biryani, Shahi Morog Polao & Chargrilled Lamb Chops',
    ],
    customizable: [
      'Adjust seating layout for 6 to 12 guests including kids high-chairs',
      'Pre-select spice levels (Mild, Medium, or Authentic Spicy) for platters',
      'Add custom family celebration signage at the table',
    ],
  },
  {
    id: 'business',
    title: 'Executive Olive & Linen Dining',
    occasion: 'Business Dinner',
    theme: 'Minimalist Olive & Linen',
    badge: 'Quiet Zone',
    icon: Briefcase,
    priceNote: 'Acoustic Privacy',
    image:
      'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=900&q=80',
    shortDesc:
      'Clean, quiet executive table styled with sage olive runners, crisp linen, and express priority kitchen service.',
    includedDecor: [
      'Minimalist Olive & Linen table setting in a quiet acoustic corner',
      'High-speed Wi-Fi access & discreet power outlet nearby',
      'Express priority billing & itemized corporate invoice',
    ],
    includedFoods: [
      'Complimentary Caramel Cold Brew or Iced Matcha welcome refreshments',
      'Artisan Sourdough & Olive Tapenade starter service',
      'Recommended Pairing: Saffron Herb Chicken Rice, Mediterranean Harvest Bowl & Grilled Salmon',
    ],
    customizable: [
      'Schedule exact arrival & course-serving times for tight meetings',
      'Request individual or consolidated single-bill invoicing',
      'Pre-select vegetarian, halal, or allergen-free dishes for guests',
    ],
  },
];

export default function ReservationsPage() {
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [activePackage, setActivePackage] = useState(null);
  const [form, setForm] = useState({
    guest_name: user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username : '',
    guest_phone: user?.phone || '',
    reservation_date: new Date().toISOString().split('T')[0],
    reservation_time: '07:30 PM',
    guests_count: 2,
    occasion: 'Birthday',
    decoration_theme: 'Birthday Balloons & Cake Setup',
    special_requests: '',
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    api.get('/tables/').then((res) => {
      setTables(res.data);
      const firstAvail = res.data.find((t) => t.status === 'Available');
      if (firstAvail && !selectedTable) setSelectedTable(String(firstAvail.id));
    });
    if (user) {
      api.get('/reservations/').then((res) => setReservations(res.data)).catch(() => {});
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleChooseTable = (tableId) => {
    setSelectedTable(String(tableId));
    document.getElementById('reservation-form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleApplyPackage = (pkg) => {
    setForm((f) => ({
      ...f,
      occasion: pkg.occasion,
      decoration_theme: pkg.theme,
      special_requests: f.special_requests || `Interested in ${pkg.title} setup.`,
    }));
    setActivePackage(null);
    document.getElementById('reservation-form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    if (!user) {
      setError('Please log in to confirm your table reservation.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/reservations/', {
        ...form,
        table: Number(selectedTable),
        guests_count: Number(form.guests_count),
      });
      setMsg('Your special table reservation request has been submitted! Our team will confirm shortly.');
      setForm((f) => ({ ...f, special_requests: '' }));
      loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not submit reservation. Please check all fields.');
    } finally {
      setSubmitting(false);
    }
  };

  const chosenTableObj = tables.find((t) => String(t.id) === String(selectedTable));

  return (
    <div className="container page-wrapper">
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <span className="badge badge-latte" style={{ marginBottom: '10px' }}>
          <PartyPopper size={14} style={{ marginRight: 6 }} /> Advance Dining &amp; Special Occasions
        </span>
        <h1 style={{ fontSize: '2.35rem', marginBottom: '8px' }}>Book a Table &amp; Celebrate Special Days</h1>
        <p style={{ color: 'var(--muted)', maxWidth: '720px' }}>
          Explore our curated Birthday, Anniversary, and Celebration table setups below. Click <strong>View Package Details</strong> on any theme to see included decorations, paired foods, and customization options.
        </p>
      </div>

      {/* SECTION 1: Special Occasion & Decorated Table Themes */}
      <div style={{ marginBottom: '50px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
          <h2>Special Occasion &amp; Decorated Table Themes</h2>
          <span style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>Click &quot;View Package Details&quot; for full food &amp; decor inclusions</span>
        </div>

        <div className="grid-2">
          {SPECIAL_PACKAGES.map((pkg) => {
            const Icon = pkg.icon;
            const isActive = form.occasion === pkg.occasion && form.decoration_theme === pkg.theme;
            return (
              <div
                key={pkg.id}
                className="card card-hover"
                style={{
                  border: isActive ? '2px solid var(--latte)' : '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ position: 'relative' }}>
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    style={{ width: '100%', height: '220px', objectFit: 'cover' }}
                  />
                  <span
                    className="badge badge-latte"
                    style={{ position: 'absolute', top: '14px', left: '14px', background: 'rgba(255,255,255,0.92)' }}
                  >
                    <Icon size={13} style={{ marginRight: 5 }} /> {pkg.occasion}
                  </span>
                  <span
                    className="badge badge-olive"
                    style={{ position: 'absolute', top: '14px', right: '14px' }}
                  >
                    {pkg.badge}
                  </span>
                </div>

                <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '1.22rem' }}>{pkg.title}</h3>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--olive)' }}>{pkg.priceNote}</span>
                  </div>
                  <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '16px', flex: 1 }}>
                    {pkg.shortDesc}
                  </p>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setActivePackage(pkg)}
                      className="btn btn-outline btn-sm"
                      style={{ flex: 1 }}
                    >
                      <Eye size={15} /> View Package Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPackage(pkg)}
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                    >
                      {isActive ? 'Selected Theme' : 'Use This Theme'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: Interior & Table Gallery */}
      <h2 style={{ marginBottom: '16px' }}>Choose Your Dining Space &amp; Interior</h2>
      <div className="grid-3" style={{ marginBottom: '44px' }}>
        {tables.map((t) => {
          const isSelected = String(t.id) === String(selectedTable);
          return (
            <div
              key={t.id}
              className="card card-hover"
              style={{
                border: isSelected ? '2px solid var(--latte)' : '1px solid var(--border)',
              }}
            >
              <img
                src={t.interior_image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'}
                alt={t.zone_name}
                style={{ width: '100%', height: '185px', objectFit: 'cover' }}
              />
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <h3 style={{ fontSize: '1.08rem' }}>Table {t.table_number} • {t.zone_name}</h3>
                  <StatusBadge status={t.status} />
                </div>
                <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: '14px' }}>
                  <Armchair size={14} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                  Seats up to <strong>{t.seating_capacity} guests</strong>
                </p>
                <button
                  type="button"
                  onClick={() => handleChooseTable(t.id)}
                  disabled={t.status !== 'Available'}
                  className={`btn btn-sm ${isSelected ? 'btn-secondary' : 'btn-primary'}`}
                  style={{ width: '100%' }}
                >
                  {t.status !== 'Available'
                    ? `Currently ${t.status}`
                    : isSelected
                    ? 'Selected for Booking'
                    : 'Select This Table'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* SECTION 3: Special Day Reservation Form */}
      <div id="reservation-form-section" className="grid-2" style={{ alignItems: 'start', marginBottom: '44px' }}>
        <div className="card">
          <div className="card-body" style={{ padding: '28px' }}>
            <h2 style={{ marginBottom: '6px' }}>Reserve &amp; Customize Theme</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
              Book online or call us at <strong>+880 1700-000100</strong> for bespoke decorations.
            </p>

            {msg && <div className="alert alert-success">{msg}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            {!user ? (
              <div style={{ padding: '18px', background: 'var(--oat)', borderRadius: '10px', textAlign: 'center' }}>
                <p style={{ marginBottom: '12px' }}>Please sign in to submit an online table reservation.</p>
                <Link to="/login" className="btn btn-primary btn-sm">Sign In to Book</Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Guest Name</label>
                    <input
                      className="form-control"
                      value={form.guest_name}
                      onChange={(e) => setForm({ ...form, guest_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input
                      className="form-control"
                      placeholder="+880 17..."
                      value={form.guest_phone}
                      onChange={(e) => setForm({ ...form, guest_phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={form.reservation_date}
                      onChange={(e) => setForm({ ...form, reservation_date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Time Slot</label>
                    <select
                      className="form-control"
                      value={form.reservation_time}
                      onChange={(e) => setForm({ ...form, reservation_time: e.target.value })}
                    >
                      <option value="12:30 PM">12:30 PM (Lunch)</option>
                      <option value="02:00 PM">02:00 PM (Lunch)</option>
                      <option value="05:30 PM">05:30 PM (Evening)</option>
                      <option value="07:30 PM">07:30 PM (Dinner)</option>
                      <option value="09:00 PM">09:00 PM (Late Dinner)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Guests</label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      className="form-control"
                      value={form.guests_count}
                      onChange={(e) => setForm({ ...form, guests_count: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Special Occasion</label>
                    <select
                      className="form-control"
                      value={form.occasion}
                      onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                    >
                      {OCCASIONS.map((occ) => (
                        <option key={occ} value={occ}>{occ}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Decoration Theme</label>
                    <select
                      className="form-control"
                      value={form.decoration_theme}
                      onChange={(e) => setForm({ ...form, decoration_theme: e.target.value })}
                    >
                      {THEMES.map((th) => (
                        <option key={th} value={th}>{th}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Special Requests (Cake message, flowers, music, platter...)</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    placeholder="e.g., Happy Birthday cake message, rose petals, corner quiet seating..."
                    value={form.special_requests}
                    onChange={(e) => setForm({ ...form, special_requests: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting || !selectedTable}>
                  {submitting ? 'Submitting Booking...' : 'Confirm Table Reservation'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Selected Table & Theme Preview */}
        <div className="card">
          <div className="card-body" style={{ padding: '28px' }}>
            <h3 style={{ marginBottom: '14px' }}>Selected Table Preview</h3>
            {chosenTableObj ? (
              <div>
                <img
                  src={chosenTableObj.interior_image}
                  alt={chosenTableObj.zone_name}
                  style={{ width: '100%', height: '210px', objectFit: 'cover', borderRadius: '12px', marginBottom: '14px' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <strong>Table {chosenTableObj.table_number} — {chosenTableObj.zone_name}</strong>
                  <span className="badge badge-olive">{chosenTableObj.seating_capacity} Seats</span>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginBottom: '16px' }}>
                  Selected Theme: <strong>{form.decoration_theme}</strong> ({form.occasion})
                </p>
              </div>
            ) : (
              <p style={{ color: 'var(--muted)' }}>Select an available table above to preview its interior.</p>
            )}

            <div style={{ background: 'var(--oat)', padding: '16px', borderRadius: '12px' }}>
              <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <Sparkles size={16} color="#A67C52" /> Complimentary Special Day Touches
              </strong>
              <ul style={{ paddingLeft: '18px', fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.8 }}>
                <li>Custom table centerpiece &amp; warm candlelight setup</li>
                <li>Personalized welcome card for Birthday &amp; Anniversary guests</li>
                <li>Priority kitchen service for pre-booked celebrations</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: My Reservations List */}
      {user && reservations.length > 0 && (
        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: '16px' }}>My Table Reservations</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Table &amp; Zone</th>
                    <th>Date &amp; Time</th>
                    <th>Guests</th>
                    <th>Occasion &amp; Theme</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.reservation_code}</strong></td>
                      <td>Table {r.table_number} ({r.zone_name})</td>
                      <td>{r.reservation_date} • {r.reservation_time}</td>
                      <td>{r.guests_count}</td>
                      <td>
                        <strong>{r.occasion}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{r.decoration_theme}</div>
                      </td>
                      <td><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Package Details Modal */}
      {activePackage && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: '680px' }}>
            <img
              src={activePackage.image}
              alt={activePackage.title}
              style={{ width: '100%', height: '240px', objectFit: 'cover' }}
            />
            <div className="card-body" style={{ padding: '26px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <span className="badge badge-latte" style={{ marginBottom: '6px' }}>{activePackage.occasion}</span>
                  <h2 style={{ fontSize: '1.6rem' }}>{activePackage.title}</h2>
                </div>
                <button onClick={() => setActivePackage(null)} className="btn btn-outline btn-sm">
                  <X size={16} />
                </button>
              </div>

              <p style={{ color: 'var(--muted)', marginBottom: '18px' }}>{activePackage.shortDesc}</p>

              {/* Included Decor */}
              <div style={{ background: 'var(--oat)', padding: '14px 16px', borderRadius: '12px', marginBottom: '14px' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', color: 'var(--mocha)' }}>
                  <CheckCircle2 size={16} color="#6F7F5F" /> Included Decor &amp; Table Setup
                </strong>
                <ul style={{ paddingLeft: '18px', fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.7 }}>
                  {activePackage.includedDecor.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>

              {/* Included Foods & Pairings */}
              <div style={{ background: 'var(--cream)', border: '1px solid var(--border)', padding: '14px 16px', borderRadius: '12px', marginBottom: '14px' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', color: 'var(--mocha)' }}>
                  <Utensils size={16} color="#A67C52" /> Complimentary Treats &amp; Recommended Foods
                </strong>
                <ul style={{ paddingLeft: '18px', fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.7 }}>
                  {activePackage.includedFoods.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>

              {/* What You Can Customize */}
              <div style={{ background: 'var(--olive-light)', padding: '14px 16px', borderRadius: '12px', marginBottom: '20px' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', color: '#3D4A32' }}>
                  <Sliders size={16} color="#4A5A3C" /> What You Can Customize
                </strong>
                <ul style={{ paddingLeft: '18px', fontSize: '0.88rem', color: '#3D4A32', lineHeight: 1.7 }}>
                  {activePackage.customizable.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button onClick={() => setActivePackage(null)} className="btn btn-outline">Close</button>
                <button onClick={() => handleApplyPackage(activePackage)} className="btn btn-primary">
                  Select This Theme &amp; Book
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
