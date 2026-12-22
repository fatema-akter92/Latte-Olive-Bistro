import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, UtensilsCrossed, User, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: '10px',
              background: 'var(--oat)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <UtensilsCrossed size={18} color="#A67C52" />
          </span>
          <span>Latte &amp; Olive Bistro</span>
          <span className="brand-dot" />
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" className="nav-link" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/menu" className="nav-link" onClick={closeMenu}>
            Menu
          </NavLink>
          <NavLink to="/reservations" className="nav-link" onClick={closeMenu}>
            Book Table
          </NavLink>

          {user && (
            <>
              <NavLink to="/cart" className="nav-link" onClick={closeMenu}>
                <ShoppingBag size={16} />
                Cart
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </NavLink>
              <NavLink to="/orders" className="nav-link" onClick={closeMenu}>
                My Orders
              </NavLink>
              <NavLink to="/profile" className="nav-link" onClick={closeMenu}>
                <User size={16} />
                Profile
              </NavLink>
            </>
          )}

          {user && (user.role === 'admin' || user.role === 'staff') && (
            <NavLink
              to="/admin"
              className="nav-link"
              style={{ background: '#EFE5D8', color: '#4A3728' }}
              onClick={closeMenu}
            >
              <LayoutDashboard size={16} />
              Admin Panel
            </NavLink>
          )}

          {!user ? (
            <>
              <NavLink to="/login" className="nav-link" onClick={closeMenu}>
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                Register
              </NavLink>
            </>
          ) : (
            <button onClick={handleLogout} className="btn btn-outline btn-sm">
              <LogOut size={15} />
              Logout
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
