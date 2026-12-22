import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Tags,
  Utensils,
  Armchair,
  Users,
  ClipboardList,
  CreditCard,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/foods', label: 'Food Menu', icon: Utensils },
  { to: '/admin/tables', label: 'Tables', icon: Armchair },
  { to: '/admin/reservations', label: 'Reservations', icon: ClipboardList },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reports', label: 'Sales Report', icon: BarChart3 },
];

const STAFF_LINKS = [
  { to: '/admin/orders', label: 'Incoming Orders', icon: ClipboardList },
  { to: '/admin/reservations', label: 'Reservations', icon: Armchair },
  { to: '/admin/payments', label: 'Billing & Payments', icon: CreditCard },
];

export default function AdminLayout() {
  const { user } = useAuth();
  const isStaff = user?.role === 'staff';
  const links = isStaff ? STAFF_LINKS : ADMIN_LINKS;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div
          style={{
            fontSize: '0.74rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            color: 'var(--muted)',
            padding: '0 10px 10px',
          }}
        >
          {isStaff ? 'Staff Kitchen Portal' : 'Restaurant Admin'}
        </div>
        <nav className="admin-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 13px',
                borderRadius: '10px',
                fontSize: '0.88rem',
                fontWeight: 600,
                background: isActive ? '#A67C52' : 'transparent',
                color: isActive ? '#FFFFFF' : '#4A3728',
                transition: 'all 0.2s',
              })}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
