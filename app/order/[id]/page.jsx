'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { getOrderById, updateOrderStatus, addOrderReview } from '@/lib/database';
import './order-details.css';

export default function OrderDetails({ params }) {
  // Unwrap the params Promise using React.use()
  const { id } = use(params);
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [hasReviewed, setHasReviewed] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          window.location.href = '/';
          return;
        }
        setUser(currentUser);

        const orderData = await getOrderById(id);
        if (!orderData || orderData.userId !== currentUser.uid) {
          // Unauthorized access
          window.location.href = '/cart';
          return;
        }

        setOrder(orderData);
        setHasReviewed(!!orderData.review);
      } catch (error) {
        console.error('Error loading order:', error);
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id]);

  const handleReviewSubmit = async () => {
    if (!reviewData.comment.trim()) {
      alert('Please enter a review');
      return;
    }

    try {
      await addOrderReview(id, reviewData);
      // Update the order state with the review data
      setOrder(prevOrder => ({
        ...prevOrder,
        review: reviewData,
        reviewedAt: new Date(),
      }));
      setHasReviewed(true);
      setShowReviewForm(false);
      alert('Thank you for your review!');
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review');
    }
  };

  const handleReturnExchange = () => {
    alert('Return/Exchange request submitted. Our team will contact you within 24 hours.');
  };

  const downloadInvoice = () => {
    // Generate simple PDF-like content and download
    const invoiceContent = `
VERVELIST INVOICE
Order #${order.orderNumber}

Order Date: ${new Date(order.createdAt.toDate()).toLocaleDateString()}
Shipping Address:
${order.shippingAddress.street}
${order.shippingAddress.city}, ${order.shippingAddress.postalCode}
${order.shippingAddress.country}
Phone: ${order.shippingAddress.phone}

ITEMS:
${order.items.map((item) => `${item.name} x${item.quantity} - P${(item.price * item.quantity).toLocaleString()}`).join('\n')}

Subtotal: P${order.total.toLocaleString()}
Shipping: Free
TAX (VAT): Included

TOTAL: P${order.total.toLocaleString()}

Payment Status: Completed
Order Status: ${order.status.toUpperCase()}

Thank you for your purchase!
    `;

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(invoiceContent));
    element.setAttribute('download', `Invoice_${order.orderNumber}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading) {
    return <div className="section-p1" style={{ textAlign: 'center', padding: '100px 0' }}>Loading...</div>;
  }

  if (!order) {
    return (
      <div className="section-p1">
        <div style={{ textAlign: 'center' }}>
          <h2>Order not found</h2>
          <Link href="/cart">Back to Orders</Link>
        </div>
      </div>
    );
  }

  const statusStages = [
    { label: 'Processing', key: 'processing', completed: order.status !== 'processing' },
    { label: 'Shipped', key: 'shipped', completed: ['shipped', 'delivered'].includes(order.status) },
    { label: 'Delivered', key: 'delivered', completed: order.status === 'delivered' },
  ];

  return (
    <>
      <section className="section-p1">
        <div className="order-details-header">
          <Link href="/cart" className="back-btn">
            <i className="fa-solid fa-arrow-left"></i> Back to Orders
          </Link>
          <h4>Order #{order.orderNumber}</h4>
          <div className={`status-badge status-${order.status}`}>
            <i className="fa-solid fa-circle"></i>
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </div>
        </div>

        <div className="order-details-grid">
          {/* Left Column */}
          <div className="order-details-left">
            {/* Shipping Progress */}
            <div className="shipping-progress">
              <h3>Shipping Progress</h3>
              <div className="progress-timeline">
                {statusStages.map((stage, idx) => (
                  <div key={stage.key} className="progress-stage">
                    <div className={`progress-dot ${stage.completed ? 'completed' : stage.key === order.status ? 'active' : ''}`}>
                      {stage.completed ? <i className="fa-solid fa-check"></i> : <span>{idx + 1}</span>}
                    </div>
                    <div className="progress-label">{stage.label}</div>
                    {idx < statusStages.length - 1 && <div className={`progress-line ${stage.completed ? 'completed' : ''}`}></div>}
                  </div>
                ))}
              </div>
              <div className="progress-info">
                <p><strong>Estimated Delivery:</strong> {new Date(new Date(order.createdAt.toDate()).getTime() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="shipping-address">
              <h3>Shipping Address</h3>
              <div className="address-box">
                <i className="fa-solid fa-map-marker-alt"></i>
                <div>
                  <p><strong>Name:</strong> {user?.name || 'Customer'}</p>
                  <p>{order.shippingAddress.street}</p>
                  <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                  <p>{order.shippingAddress.country}</p>
                  <p><strong>Phone:</strong> {order.shippingAddress.phone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="order-details-right">
            {/* Order Items */}
            <div className="order-items-section">
              <h3>Order Items</h3>
              <div className="items-list">
                {order.items.map((item, idx) => (
                  <div key={idx} className="item-row">
                    <img
                      src={`/img/products/${item.image}`}
                      alt={item.name}
                      className="item-image"
                    />
                    <div className="item-info">
                      <h4>{item.name}</h4>
                      <p className="item-sku">SKU: {Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                      <p className="item-quantity">Qty: {item.quantity}</p>
                    </div>
                    <div className="item-price">P{(item.price * item.quantity).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Itemized Receipt */}
            <div className="itemized-receipt">
              <h3>Receipt</h3>
              <div className="receipt-rows">
                <div className="receipt-row">
                  <span>Subtotal:</span>
                  <span>P{order.total.toLocaleString()}</span>
                </div>
                <div className="receipt-row">
                  <span>Discount:</span>
                  <span>—</span>
                </div>
                <div className="receipt-row">
                  <span>Shipping:</span>
                  <span className="free">Free</span>
                </div>
                <div className="receipt-row">
                  <span>Tax (VAT):</span>
                  <span>Included</span>
                </div>
                <div className="receipt-row total">
                  <span>Total Amount:</span>
                  <span>P{order.total.toLocaleString()}</span>
                </div>
              </div>
              <div className="receipt-meta">
                <p>Order Date: {new Date(order.createdAt.toDate()).toLocaleDateString()}</p>
                <p>Payment Method: Credit/Debit Card</p>
                <p>Payment Status: <strong>Completed</strong></p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button className="action-btn track-btn">
            <i className="fa-solid fa-truck"></i> Track Package
          </button>
          <button className="action-btn invoice-btn" onClick={downloadInvoice}>
            <i className="fa-solid fa-file-download"></i> Download Invoice
          </button>
          {order.status !== 'delivered' && (
            <button className="action-btn return-btn" onClick={handleReturnExchange}>
              <i className="fa-solid fa-arrow-rotate-left"></i> Return/Exchange
            </button>
          )}
          <button className="action-btn review-btn" onClick={() => setShowReviewForm(!showReviewForm)}>
            <i className="fa-solid fa-star"></i> {hasReviewed ? 'Edit Review' : 'Write Review'}
          </button>
        </div>

        {/* Review Form */}
        {showReviewForm && (
          <div className="review-form-section">
            <h3>Share Your Review</h3>
            <div className="review-form">
              <div className="rating-input">
                <label>Rating:</label>
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      className={`star ${star <= reviewData.rating ? 'active' : ''}`}
                      onClick={() => setReviewData({ ...reviewData, rating: star })}
                    >
                      <i className="fa-solid fa-star"></i>
                    </button>
                  ))}
                </div>
              </div>
              <div className="comment-input">
                <label>Your Review:</label>
                <textarea
                  value={reviewData.comment}
                  onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                  placeholder="Share your experience with this order..."
                  rows="5"
                />
              </div>
              <div className="review-actions">
                <button className="submit-review" onClick={handleReviewSubmit}>
                  <i className="fa-solid fa-paper-plane"></i> Submit Review
                </button>
                <button className="cancel-review" onClick={() => setShowReviewForm(false)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Review Display */}
        {hasReviewed && !showReviewForm && (
          <div className="review-display">
            <h3>Your Review</h3>
            <div className="review-card">
              <div className="review-rating">
                {[...Array(5)].map((_, idx) => (
                  <i
                    key={idx}
                    className={`fa-solid fa-star ${idx < order.review.rating ? 'active' : ''}`}
                  ></i>
                ))}
              </div>
              <p className="review-text">{order.review.comment}</p>
              <p className="review-date">
                Reviewed on {new Date(order.reviewedAt?.toDate?.() || order.reviewedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
