import { createContext, useContext, useEffect, useState } from 'react';

const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_FEE = 80;

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('tainysells_cart');
      const parsed = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(parsed)) return [];
      const merged = [];
      parsed.forEach((entry) => {
        if (!entry || !entry._id) return;
        const existing = merged.find((m) => m._id === entry._id);
        if (existing) {
          existing.quantity += Number(entry.quantity) || 1;
        } else {
          merged.push({
            _id: entry._id,
            title: entry.title,
            price: entry.price,
            image: entry.image || '',
            weightInGrams: entry.weightInGrams,
            quantity: Number(entry.quantity) || 1,
          });
        }
      });
      return merged;
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('tainysells_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product) => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item._id === product._id);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [
        ...prev,
        {
          _id: product._id,
          title: product.title,
          price: product.price,
          image: product.images?.[0] || '',
          weightInGrams: product.weightInGrams,
          quantity: 1,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item._id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setItems((prev) => prev.filter((item) => item._id !== id));
  };

  const clearCart = () => setItems([]);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCharge =
    items.length > 0 && cartTotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
  const grandTotal = cartTotal + deliveryCharge;
  const amountForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - cartTotal);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        itemCount,
        cartTotal,
        deliveryCharge,
        grandTotal,
        amountForFreeDelivery,
        freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
