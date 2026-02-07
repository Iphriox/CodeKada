'use client';

import { useState } from 'react';
import { getCurrentUser } from '@/lib/auth';

export default function ProductModal({ product, onClose }) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  const handleAddToCart = async () => {
    // Check if user is logged in
    try {
      const user = await getCurrentUser();
      if (!user) {
        // User not logged in - trigger login modal and show message
        setMessage('Please login first to add items to cart');
        try {
          window.dispatchEvent(new CustomEvent('openLoginModal'));
        } catch (e) {
          console.warn('Failed to dispatch openLoginModal event', e);
        }
        setTimeout(() => {
          setMessage('');
        }, 3000);
        return;
      }

      // User is logged in, proceed with adding to cart
      // Get existing cart from localStorage
      const savedCart = localStorage.getItem('cart');
      let cart = [];
      
      if (savedCart) {
        try {
          cart = JSON.parse(savedCart);
        } catch (error) {
          console.error('Error parsing cart:', error);
        }
      }

      // Check if product already in cart
      const existingItem = cart.find(item => item.id === product.id);
      
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: quantity,
          image: product.image,
          imageUrl: product.imageUrl,
        });
      }

      // Ensure price is number
      cart = cart.map(item => ({ ...item, price: Number(item.price) }));

      // Save to localStorage
      localStorage.setItem('cart', JSON.stringify(cart));

      // Dispatch event so other tabs/components update immediately
      try {
        window.dispatchEvent(new CustomEvent('cartUpdated', { detail: cart }));
      } catch (e) {
        console.warn('Failed to dispatch cartUpdated event', e);
      }

      // Show confirmation message
      setMessage(`Added ${quantity} item(s) to cart!`);
      setTimeout(() => {
        onClose();
        setMessage('');
      }, 1500);
    } catch (error) {
      console.error('Error checking authentication:', error);
      setMessage('Error adding to cart. Please try again.');
      setTimeout(() => {
        setMessage('');
      }, 3000);
    }
  };

  const increaseQuantity = () => setQuantity(q => q + 1);
  const decreaseQuantity = () => setQuantity(q => (q > 1 ? q - 1 : 1));

  return (
    <div className="product-modal active">
      <div className="modal-content">
        <button
          className="close-modal"
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
        <div className="modal-image">
          {
            (() => {
              const src = product.imageUrl || (product.image ? `/img/products/${product.image}` : '/img/products/placeholder.svg');
              return (
                <img
                  src={src}
                  alt={product.name}
                  onError={(e) => { e.target.onerror = null; e.target.src = '/img/products/placeholder.svg'; }}
                />
              );
            })()
          }
        </div>
        <div className="modal-details">
          <h3>{product.brand}</h3>
          <h2>{product.name}</h2>
          <div className="price">P{product.price}</div>
          <p className="description">
            {product.description || 'This premium product offers exceptional quality and value. Crafted with attention to detail and designed for maximum comfort and durability. Perfect for everyday use or special occasions.'}
          </p>

          {/* Quantity Selector */}
          <div className="quantity-selector" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <label>Quantity:</label>
            <button 
              onClick={decreaseQuantity}
              style={{ padding: '5px 10px', cursor: 'pointer', background: '#f0f0f0', border: '1px solid #ddd' }}
            >
              −
            </button>
            <input 
              type="number" 
              value={quantity} 
              readOnly 
              style={{ width: '50px', textAlign: 'center', padding: '5px', border: '1px solid #ddd' }}
            />
            <button 
              onClick={increaseQuantity}
              style={{ padding: '5px 10px', cursor: 'pointer', background: '#f0f0f0', border: '1px solid #ddd' }}
            >
              +
            </button>
          </div>

          {/* Message */}
          {message && (
            <p style={{ color: message.includes('Please login') ? '#dc2626' : '#0f766e', fontWeight: 'bold', marginBottom: '10px' }}>
              {message}
            </p>
          )}

          <div className="modal-actions">
            <button 
              className="btn-cart"
              onClick={handleAddToCart}
              style={{ flex: 1 }}
            >
              <i className="fa-solid fa-cart-plus"></i> Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
