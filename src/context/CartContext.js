import React, { createContext, useState, useContext } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (product, quantity, color) => {
    const existingIndex = cart.findIndex(
      item => item.productId === product._id && item.selectedColor === color?.name
    );

    if (existingIndex > -1) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += quantity;
      setCart(newCart);
    } else {
      setCart([...cart, {
        productId: product._id,
        name: product.name,
        price: product.basePrice,
        quantity,
        selectedColor: color?.name,
        image: color?.image || product.images[0]
      }]);
    }
  };

  const removeFromCart = (id, colorName) => {
    setCart(cart.filter(item => !(item.productId === id && item.selectedColor === colorName)));
  };

  const updateQuantity = (id, colorName, newQuantity) => {
    if (newQuantity < 1) return;
    setCart(cart.map(item => 
      (item.productId === id && item.selectedColor === colorName) 
        ? { ...item, quantity: newQuantity } 
        : item
    ));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ 
      cart, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      clearCart, 
      total 
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
