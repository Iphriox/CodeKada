'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  addProduct,
  deleteProduct,
  getProducts,
  getAuditLogs,
  createAuditLog,
} from '@/lib/database';
import { getCurrentUser, logoutUser } from '@/lib/auth';
import { storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import Link from 'next/link';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('products');
  const [showAddForm, setShowAddForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    price: '',
    description: '',
    category: '',
    imageUrl: '',
    imageFile: null,
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  // Check if user is admin on mount
  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') {
          router.push('/');
          return;
        }
        setUser(currentUser);
        await loadProducts();
        await loadAuditLogs();
      } catch (error) {
        console.error('Error checking admin status:', error);
        router.push('/');
      } finally {
        setLoading(false);
      }
    };

    checkAdmin();
  }, [router]);

  const loadProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      showMessage('error', 'Failed to load products');
    }
  };

  const loadAuditLogs = async () => {
    try {
      const logs = await getAuditLogs();
      setAuditLogs(logs);
    } catch (error) {
      showMessage('error', 'Failed to load audit logs');
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        showMessage('error', 'Please upload a JPEG, PNG, or WebP image');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showMessage('error', 'File size must be less than 5MB');
        return;
      }
      setFormData((prev) => ({
        ...prev,
        imageFile: file,
      }));
    }
  };

  const uploadImageToFirebase = async (file) => {
    try {
      // Convert file to base64 and use a data URL for now
      // Or upload via a backend endpoint (recommended for production)
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64Data = event.target.result;
          // Store as data URL - for production, upload to backend then to storage
          resolve(base64Data);
        };
        reader.onerror = () => {
          reject(new Error('Failed to read file'));
        };
        reader.readAsDataURL(file);
      });
    } catch (error) {
      console.error('Error preparing image:', error);
      throw error;
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.brand ||
      !formData.price ||
      (!formData.imageUrl && !formData.imageFile)
    ) {
      showMessage('error', 'Please fill in all required fields (including image)');
      return;
    }

    setUploading(true);

    try {
      let imageUrl = formData.imageUrl;

      // If file was selected, upload it
      if (formData.imageFile) {
        imageUrl = await uploadImageToFirebase(formData.imageFile);
      }

      const productId = await addProduct({
        name: formData.name,
        brand: formData.brand,
        price: parseFloat(formData.price),
        description: formData.description,
        category: formData.category,
        imageUrl: imageUrl,
      });

      // Create audit log
      await createAuditLog(user.uid, 'CREATE', 'PRODUCT', {
        productId,
        productName: formData.name,
      });

      // Reset form
      setFormData({
        name: '',
        brand: '',
        price: '',
        description: '',
        category: '',
        imageUrl: '',
        imageFile: null,
      });
      setShowAddForm(false);

      // Reload data
      await loadProducts();
      await loadAuditLogs();

      showMessage('success', 'Product added successfully!');
    } catch (error) {
      console.error('Error adding product:', error);
      showMessage('error', 'Failed to add product');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (!confirm(`Are you sure you want to delete "${productName}"?`)) {
      return;
    }

    try {
      await deleteProduct(productId);

      // Create audit log
      await createAuditLog(user.uid, 'DELETE', 'PRODUCT', {
        productId,
        productName,
      });

      // Reload data
      await loadProducts();
      await loadAuditLogs();

      showMessage('success', 'Product deleted successfully!');
    } catch (error) {
      console.error('Error deleting product:', error);
      showMessage('error', 'Failed to delete product');
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      router.push('/');
    } catch (error) {
      console.error('Error logging out:', error);
      showMessage('error', 'Failed to logout');
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loader"></div>
        <p>Loading Dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="admin-header">
        <div className="header-content">
          <Link href="/" className="admin-logo">
            <i className="fas fa-arrow-left"></i> Back to Store
          </Link>
          <h1>Admin Dashboard</h1>
          <div className="user-menu">
            <span className="user-info">
              <i className="fas fa-user-shield"></i> {user.name} ({user.role})
            </span>
            <button className="logout-btn" onClick={handleLogout}>
              <i className="fas fa-sign-out-alt"></i> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Message */}
      {message.text && (
        <div className={`message message-${message.type}`}>
          <i className={`fas fa-${message.type === 'success' ? 'check' : 'exclamation'}-circle`}></i>
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          <i className="fas fa-box"></i> Products ({products.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          <i className="fas fa-history"></i> Audit Logs ({auditLogs.length})
        </button>
      </div>

      {/* Content */}
      <div className="admin-content">
        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="tab-panel">
            <div className="panel-header">
              <h2>Product Management</h2>
              <button
                className="add-product-btn"
                onClick={() => setShowAddForm(!showAddForm)}
              >
                <i className="fas fa-plus"></i> {showAddForm ? 'Cancel' : 'Add Product'}
              </button>
            </div>

            {/* Add Product Form */}
            {showAddForm && (
              <form className="add-product-form" onSubmit={handleAddProduct}>
                <h3>Add New Product</h3>

                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Light Blue LS Polo"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Brand *</label>
                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleInputChange}
                      placeholder="e.g., Zalora"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Price *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="e.g., 599"
                      step="0.01"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    placeholder="e.g., Mens, Womens, Accessories"
                  />
                </div>

                <div className="form-group">
                  <label>Image Upload (JPEG/PNG/WebP) *</label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    placeholder="Upload product image"
                  />
                  {formData.imageFile && (
                    <small style={{ color: '#0f766e', marginTop: '5px', display: 'block' }}>
                      ✓ File selected: {formData.imageFile.name}
                    </small>
                  )}
                  <small style={{ display: 'block', marginTop: '5px', color: '#666' }}>
                    Or paste image URL below (optional if file is uploaded)
                  </small>
                </div>

                <div className="form-group">
                  <label>Image URL (optional if file uploaded)</label>
                  <input
                    type="url"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleInputChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Product description..."
                    rows="4"
                  ></textarea>
                </div>

                <button type="submit" className="submit-btn" disabled={uploading}>
                  <i className={`fas fa-${uploading ? 'spinner fa-spin' : 'save'}`}></i> {uploading ? 'Uploading...' : 'Save Product'}
                </button>
              </form>
            )}

            {/* Products Table */}
            <div className="products-table-container">
              {products.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-inbox"></i>
                  <p>No products yet. Add your first product!</p>
                </div>
              ) : (
                <table className="products-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Brand</th>
                      <th>Price</th>
                      <th>Category</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="product-thumbnail"
                          />
                        </td>
                        <td>{product.name}</td>
                        <td>{product.brand}</td>
                        <td>${product.price.toFixed(2)}</td>
                        <td>{product.category || 'N/A'}</td>
                        <td>
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteProduct(product.id, product.name)}
                          >
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* Audit Logs Tab */}
        {activeTab === 'audit' && (
          <div className="tab-panel">
            <div className="panel-header">
              <h2>Audit Logs</h2>
              <span className="log-count">{auditLogs.length} entries</span>
            </div>

            <div className="audit-logs-container">
              {auditLogs.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-history"></i>
                  <p>No audit logs yet</p>
                </div>
              ) : (
                <div className="audit-logs">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="audit-log-entry">
                      <div className="log-header">
                        <span className={`action-badge action-${log.action.toLowerCase()}`}>
                          {log.action}
                        </span>
                        <span className="log-timestamp">
                          {new Date(log.timestamp?.toDate?.() || log.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="log-details">
                        <p>
                          <strong>Type:</strong> {log.targetType}
                        </p>
                        {log.details?.productName && (
                          <p>
                            <strong>Product:</strong> {log.details.productName}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
