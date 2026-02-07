'use client';

import { useState, useEffect } from 'react';
import ProductModal from '@/components/ProductModal.jsx';
import { getProducts } from '@/lib/database';

export default function Catalogue() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load products from Firestore on mount
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
        // Debug: log products to help diagnose thumbnail issues
        console.log('Catalogue - loaded products:', data);
      } catch (error) {
        console.error('Error loading products:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      {/* Catalogue Hero */}
      <section id="c-hero">
        <h2>SALE ON SALE</h2>
        <p>TODAY ONLY</p>
        <h4>25% OFF EVERYTHING</h4>
      </section>

      {/* Products Section */}
      <section id="product1" className="section-p1">
        <hr />
        <div className="search-bar-container">
          <input
            type="text"
            id="live_search"
            placeholder="Search Brand or Product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="pro-container">
          {loading ? (
            <p>Loading products...</p>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div
                key={product.id}
                className="pro"
                onClick={() => setSelectedProduct(product)}
              >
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
                <div className="des">
                  <span>{product.brand}</span>
                  <h5>{product.name}</h5>
                  <div className="star">
                    <i className="fa-solid fa-star"></i>
                    <i className="fa-solid fa-star"></i>
                    <i className="fa-solid fa-star"></i>
                    <i className="fa-solid fa-star"></i>
                    <i className="fa-solid fa-star"></i>
                  </div>
                  <h4>P{product.price}</h4>
                </div>
                <a href="#">
                  <i className="fa-solid fa-cart-shopping fa-lg cart"></i>
                </a>
              </div>
            ))
          ) : (
            <p>No products found. Try a different search.</p>
          )}
        </div>
      </section>

      {/* Pagination */}
      <section id="pagination" className="section-p1">
        <a href="#">1</a>
        <a href="#">2</a>
        <a href="#">
          <i className="fa-solid fa-arrow-right fa-lg"></i>
        </a>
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

      {/* Product Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}
