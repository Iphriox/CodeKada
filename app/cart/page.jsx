'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { getUserOrders, createOrder } from '@/lib/database';
import './orders.css';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('orders'); // orders or cart

  // Cart items persisted in localStorage
  const [cartItems, setCartItems] = useState([]);

  // Helper to update cart state + persist + notify listeners
  const setCartAndPersist = (newCart) => {
    setCartItems(newCart);
    try {
      localStorage.setItem('cart', JSON.stringify(newCart));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
    try {
      window.dispatchEvent(new CustomEvent('cartUpdated', { detail: newCart }));
    } catch (e) {
      // ignore
    }
  };

  // Initialize cart from localStorage on mount and listen for external updates
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
      }
    }

    const onCartUpdated = (e) => {
      try {
        const updated = e?.detail ?? JSON.parse(localStorage.getItem('cart') || '[]');
        setCartItems(updated);
      } catch (err) {
        console.error('Error handling cartUpdated event', err);
      }
    };

    window.addEventListener('cartUpdated', onCartUpdated);
    return () => window.removeEventListener('cartUpdated', onCartUpdated);
  }, []);

  useEffect(() => {
    const loadUserAndOrders = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          // Redirect to login if not authenticated
          window.location.href = '/';
          return;
        }
        setUser(currentUser);
        
        // Load user's orders
        const userOrders = await getUserOrders(currentUser.uid);
        setOrders(userOrders);
      } catch (error) {
        console.error('Error loading orders:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserAndOrders();
  }, []);

  const removeFromCart = (id) => {
    const updatedCart = cartItems.filter((item) => item.id !== id);
    setCartAndPersist(updatedCart);
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
    } else {
      const updated = cartItems.map((item) =>
        item.id === id ? { ...item, quantity } : item
      );
      setCartAndPersist(updated);
    }
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    // Create order
    const orderData = {
      items: cartItems,
      total,
      shippingAddress: {
        street: '123 Sample Street',
        city: 'Sample City',
        country: 'Philippines',
        postalCode: '12345',
        phone: '+63 912 345 6789',
      },
      paymentMethod: 'card',
    };

    try {
      await createOrder(user.uid, orderData);
      setCartAndPersist([]);
      setActiveTab('orders');
      // Reload orders
      const userOrders = await getUserOrders(user.uid);
      setOrders(userOrders);
      alert('Order placed successfully!');
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order');
    }
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (loading) {
    return <div className="section-p1" style={{ textAlign: 'center', padding: '100px 0' }}>Loading...</div>;
  }

  return (
    <>
      <section className="section-p1">
        <div className="orders-header">
          <h2>My Shopping & Orders</h2>
        </div>

        {/* Tab Navigation */}
        <div className="orders-tabs">
          <button
            className={`tab-button ${activeTab === 'cart' ? 'active' : ''}`}
            onClick={() => setActiveTab('cart')}
          >
            <i className="fa-solid fa-shopping-cart"></i> Shopping Cart ({cartItems.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <i className="fa-solid fa-box"></i> My Orders ({orders.length})
          </button>
        </div>

        {/* Shopping Cart Tab */}
        {activeTab === 'cart' && (
          <div className="cart-section">
            {cartItems.length > 0 ? (
              <>
                <div className="cart-summary">
                  <h3>{cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in cart</h3>
                  <div className="total-info">
                    <div className="total-label">Subtotal:</div>
                    <div className="total-amount">P{cartTotal.toLocaleString()}</div>
                  </div>
                </div>

                <div className="cart-items">
                  {cartItems.map((item) => (
                    <div key={item.id} className="cart-item">
                      <img
                        src={item.imageUrl || (item.image ? `/img/products/${item.image}` : '/img/products/placeholder.svg')}
                        alt={item.name}
                        className="cart-item-image"
                        onError={(e) => { e.target.onerror = null; e.target.src = '/img/products/placeholder.svg'; }}
                      />
                      <div className="cart-item-details">
                        <h3>{item.name}</h3>
                        <div className="price">P{item.price.toLocaleString()}</div>
                      </div>
                      <div className="quantity-control">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                          min="1"
                        />
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                      </div>
                      <div className="item-total">P{(item.price * item.quantity).toLocaleString()}</div>
                      <button
                        className="remove-btn"
                        onClick={() => removeFromCart(item.id)}
                        title="Remove from cart"
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  ))}
                </div>

                <div className="cart-checkout">
                  <div className="checkout-summary">
                    <div className="summary-row">
                      <span>Subtotal:</span>
                      <span>P{cartTotal.toLocaleString()}</span>
                    </div>
                    <div className="summary-row">
                      <span>Shipping:</span>
                      <span>Free</span>
                    </div>
                    <div className="summary-row total">
                      <span>Total:</span>
                      <span>P{cartTotal.toLocaleString()}</span>
                    </div>
                  </div>
                  <button className="checkout-btn" onClick={handleCheckout}>
                    <i className="fa-solid fa-credit-card"></i> Proceed to Checkout
                  </button>
                  <Link href="/catalogue" className="continue-shopping-btn">
                    <i className="fa-solid fa-arrow-left"></i> Continue Shopping
                  </Link>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <i className="fa-solid fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p>Add items to get started!</p>
                <Link href="/catalogue" className="browse-btn">
                  Browse Products
                </Link>
              </div>
            )}
          </div>
        )}

        {/* My Orders Tab */}
        {activeTab === 'orders' && (
          <div className="orders-section">
            {orders.length > 0 ? (
              <div className="orders-list">
                {orders.map((order) => (
                  <Link
                    href={`/order/${order.id}`}
                    key={order.id}
                    className="order-card"
                  >
                    <div className="order-header">
                      <div className="order-info">
                        <h3>Order #{order.orderNumber}</h3>
                        <p className="order-date">
                          {new Date(order.createdAt.toDate()).toLocaleDateString()}
                        </p>
                      </div>
                      <div className={`status-badge status-${order.status}`}>
                        <i className="fa-solid fa-circle"></i>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </div>
                    </div>

                    <div className="order-content">
                      <div className="order-items">
                        <div className="items-count">
                          {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                        </div>
                        <div className="items-preview">
                          {order.items.slice(0, 3).map((item, idx) => (
                            <div key={idx} className="item-thumb">
                              <img
                                src={item.imageUrl || (item.image ? `/img/products/${item.image}` : '/img/products/placeholder.svg')}
                                alt={item.name}
                                onError={(e) => { e.target.onerror = null; e.target.src = '/img/products/placeholder.svg'; }}
                              />
                            </div>
                          ))}
                          {order.items.length > 3 && (
                            <div className="item-more">+{order.items.length - 3}</div>
                          )}
                        </div>
                      </div>
                      <div className="order-total">
                        P{order.total.toLocaleString()}
                      </div>
                    </div>

                    <div className="order-footer">
                      <span className="view-details">View Details →</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <i className="fa-solid fa-inbox"></i>
                <h3>No orders yet</h3>
                <p>Start shopping to place your first order!</p>
                <Link href="/catalogue" className="browse-btn">
                  Shop Now
                </Link>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Newsletter */}
      <section id="newsletter" className="section-p1 section-m1">
        <div className="newstext">
          <h4>Sign Up for Newsletter</h4>
          <p>
            Get updates on our latest <span>special offers</span> and{' '}
            <span>new arrivals</span>.
          </p>
        </div>
        <div className="form">
          <input type="text" placeholder="Email address" />
          <button className="global">Sign-up</button>
        </div>
      </section>
    </>
  );
}
