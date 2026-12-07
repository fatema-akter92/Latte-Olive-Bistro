import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';

import HomePage from './pages/customer/HomePage';
import LoginPage from './pages/customer/LoginPage';
import RegisterPage from './pages/customer/RegisterPage';
import MenuPage from './pages/customer/MenuPage';
import FoodDetailsPage from './pages/customer/FoodDetailsPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import MyOrdersPage from './pages/customer/MyOrdersPage';
import OrderDetailsPage from './pages/customer/OrderDetailsPage';
import ProfilePage from './pages/customer/ProfilePage';
import ReservationsPage from './pages/customer/ReservationsPage';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import CategoryManagement from './pages/admin/CategoryManagement';
import FoodManagement from './pages/admin/FoodManagement';
import TableManagement from './pages/admin/TableManagement';
import OrderManagement from './pages/admin/OrderManagement';
import PaymentManagement from './pages/admin/PaymentManagement';
import CustomerManagement from './pages/admin/CustomerManagement';
import SalesReport from './pages/admin/SalesReport';
import ReservationManagement from './pages/admin/ReservationManagement';

function AdminIndexRoute() {
  const { user } = useAuth();
  if (user?.role === 'staff') {
    return <Navigate to="/admin/orders" replace />;
  }
  return <AdminDashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/menu/:id" element={<FoodDetailsPage />} />
            <Route path="/reservations" element={<ReservationsPage />} />

            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <CartPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <MyOrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders/:id"
              element={
                <ProtectedRoute>
                  <OrderDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin', 'staff']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminIndexRoute />} />
              <Route path="categories" element={<CategoryManagement />} />
              <Route path="foods" element={<FoodManagement />} />
              <Route path="tables" element={<TableManagement />} />
              <Route path="reservations" element={<ReservationManagement />} />
              <Route path="orders" element={<OrderManagement />} />
              <Route path="payments" element={<PaymentManagement />} />
              <Route path="customers" element={<CustomerManagement />} />
              <Route path="reports" element={<SalesReport />} />
            </Route>
          </Routes>
          <Footer />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
