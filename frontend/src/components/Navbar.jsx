import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, UtensilsCrossed, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              background: 'var(--oat)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <UtensilsCrossed size={19} color="#A67C52" />
          </span>
          <span>Latte &amp; Olive Bistro</span>
          <span className="brand-dot" />
        </Link>

        <nav className="nav-links">
          <NavLink to="/" className="nav-link" end>
            Home
          </NavLink>
          <NavLink to="/menu" className="nav-link">
            Menu
          </NavLink>
          <NavLink to="/reservations" className="nav-link">
            Book Table
          </NavLink>

          {user && (
            <>
              <NavLink to="/cart" className="nav-link">
                <ShoppingBag size={16} />
                Cart
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </NavLink>
              <NavLink to="/orders" className="nav-link">
                My Orders
              </NavLink>
              <NavLink to="/profile" className="nav-link">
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
            >
              <LayoutDashboard size={16} />
              Admin Panel
            </NavLink>
          )}

          {!user ? (
            <>
              <NavLink to="/login" className="nav-link">
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-primary btn-sm">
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
