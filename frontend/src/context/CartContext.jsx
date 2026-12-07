import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], total_price: '0.00' });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart({ items: [], total_price: '0.00' });
      return;
    }
    setLoading(true);
    try {
      const res = await api.get('/cart/');
      setCart(res.data);
    } catch {
      // ignore if unauthenticated
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (foodItemId, quantity = 1) => {
    const res = await api.post('/cart/add/', { food_item: foodItemId, quantity });
    setCart(res.data);
    return res.data;
  };

  const updateQuantity = async (cartItemId, quantity) => {
    const res = await api.patch(`/cart/items/${cartItemId}/`, { quantity });
    setCart(res.data);
  };

  const removeItem = async (cartItemId) => {
    const res = await api.delete(`/cart/items/${cartItemId}/`);
    setCart(res.data);
  };

  const cartCount = cart.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <CartContext.Provider
      value={{ cart, loading, fetchCart, addToCart, updateQuantity, removeItem, cartCount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
