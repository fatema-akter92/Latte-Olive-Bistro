import { Link } from 'react-router-dom';
import { UtensilsCrossed, MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer" style={{ textAlign: 'left', padding: '28px 0 16px' }}>
      <div className="container">
        <div className="grid-4" style={{ gap: '24px', marginBottom: '20px' }}>
          {/* Brand Column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <UtensilsCrossed size={18} color="#A67C52" />
              <strong style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.15rem', color: 'var(--mocha)' }}>
                Latte &amp; Olive Bistro
              </strong>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.84rem', lineHeight: 1.55 }}>
              Artisan Mediterranean &amp; authentic Bangladeshi classics — crafted fresh every day for dine-in and celebrations.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ marginBottom: '8px', color: 'var(--mocha)', fontSize: '0.92rem' }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.84rem', color: 'var(--muted)' }}>
              <Link to="/">Home</Link>
              <Link to="/menu">Full Menu</Link>
              <Link to="/reservations">Book a Table</Link>
              <Link to="/orders">My Orders</Link>
            </div>
          </div>

          {/* Opening Hours */}
          <div>
            <h4 style={{ marginBottom: '8px', color: 'var(--mocha)', fontSize: '0.92rem' }}>Opening Hours</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.84rem', color: 'var(--muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Clock size={14} color="#A67C52" />
                <span>Mon – Thu: 10:00 AM – 10:30 PM</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Clock size={14} color="#A67C52" />
                <span>Fri – Sun: 10:00 AM – 11:30 PM</span>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ marginBottom: '8px', color: 'var(--mocha)', fontSize: '0.92rem' }}>Visit &amp; Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.84rem', color: 'var(--muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <MapPin size={14} color="#A67C52" />
                <span>42 Olive Grove Ave, Dhanmondi</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Phone size={14} color="#A67C52" />
                <span>+880 1700-000100</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Mail size={14} color="#A67C52" />
                <span>hello@latteolivebistro.com</span>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '0.83rem',
            color: 'var(--muted)',
          }}
        >
          <span style={{ fontStyle: 'italic', fontFamily: "'Playfair Display', serif", color: 'var(--mocha)' }}>
            &ldquo;Good food is the foundation of genuine happiness.&rdquo;
          </span>
          <span>
            &copy; {new Date().getFullYear()} Latte &amp; Olive Bistro &bull; <strong>Developed by Fatema</strong>
          </span>
        </div>
      </div>
    </footer>
  );
}
