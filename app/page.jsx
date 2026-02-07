'use client';

import { useState } from 'react';
import ProductModal from '@/components/ProductModal.jsx';

const PRODUCTS = [
  { id: 1, name: 'Light Blue LS Polo', brand: 'Zalora', price: '599', image: 'n1.jpg' },
  { id: 2, name: 'Jamie Oliver Ahh Polo', brand: 'Abibas', price: '439', image: 'n2.jpg' },
  { id: 3, name: 'White Long-Sleeve Polo', brand: 'Callme Kelvin', price: '320', image: 'n3.jpg' },
  { id: 4, name: 'Army Ahh Shirt', brand: 'Mike', price: '479', image: 'n4.jpg' },
  { id: 5, name: '2010s Ahh Polo', brand: 'Jonard', price: '629', image: 'n5.jpg' },
  { id: 6, name: 'Short Shorts', brand: 'Under Arms', price: '899', image: 'n6.jpg' },
  { id: 7, name: 'Brown Long-Sleeve Polo', brand: 'Congrats', price: '129', image: 'n7.jpg' },
  { id: 8, name: 'Gangsta Shii Polo', brand: 'Cuuci', price: '229', image: 'n8.jpg' },
];

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState(null);

  return (
    <>
      {/* Hero Section */}
      <section id="hero">
        <h4>Define Your Look</h4>
        <h2>Style You Need</h2>
        <h1>Curated For You</h1>
        <p>Save more with coupons & up to 70% off!</p>
        <button>Shop Now!</button>
      </section>

      {/* Features Section */}
      <section id="feature" className="section-p1">
        <div className="fe-box">
          <img src="/img/features/fe1.png" alt="Free Shipping" />
          <h6>Free Shipping</h6>
        </div>
        <div className="fe-box">
          <img src="/img/features/fe2.png" alt="Big Sale" />
          <h6>Big Sale</h6>
        </div>
        <div className="fe-box">
          <img src="/img/features/fe3.png" alt="Save Money" />
          <h6>Save Your Money</h6>
        </div>
        <div className="fe-box">
          <img src="/img/features/fe4.png" alt="Weekend Deals" />
          <h6>Weekend Deals</h6>
        </div>
        <div className="fe-box">
          <img src="/img/features/fe5.png" alt="Black Friday" />
          <h6>Black Friday</h6>
        </div>
      </section>

      {/* Featured Products */}
      <section id="product1" className="section-p1">
        <h2>Featured Products</h2>
        <p>Summer Collection. New Modern Design</p>
        <hr />
        <div className="pro-container">
          {PRODUCTS.slice(0, 4).map((product) => (
            <div
              key={product.id}
              className="pro"
              onClick={() => setSelectedProduct(product)}
            >
              <img src={`/img/products/${product.image}`} alt={product.name} />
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
          ))}
        </div>
      </section>

      {/* Banner */}
      <section id="banner" className="section-m1">
        <h4>Electronic Devices</h4>
        <h2>
          Up to <span>70%</span> Off! Gadgets & Computer Accessories
        </h2>
        <button className="global">Explore More</button>
      </section>

      {/* New Arrivals */}
      <section id="product1" className="section-p1">
        <h2>New Arrivals</h2>
        <p>New Casual Modern Attires</p>
        <hr />
        <div className="pro-container">
          {PRODUCTS.map((product) => (
            <div
              key={product.id}
              className="pro"
              onClick={() => setSelectedProduct(product)}
            >
              <img src={`/img/products/${product.image}`} alt={product.name} />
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
          ))}
        </div>
      </section>

      {/* Small Banners */}
      <section id="sm-banner" className="section-p1">
        <div className="banner-box">
          <h4>Krazy Deals!</h4>
          <h2>
            BUY 1 <br />
            GET 1
          </h2>
          <span>The Best Classic Fit Is On Sale!</span>
          <button className="white">Learn More</button>
        </div>
        <div className="banner-box banner-box2">
          <h4>2026</h4>
          <h2>
            NEW <br />
            LOOK
          </h2>
          <span>Up To 50% Off</span>
          <button className="white">Learn More</button>
        </div>
      </section>

      {/* Banner 3 */}
      <section id="banner3">
        <div className="banner-box">
          <h2>SEASONAL SALE</h2>
          <h3>Makeup & Cosmetics 50% Off</h3>
        </div>
        <div className="banner-box banner-box2">
          <h2>
            NEW FOOTWEAR <br />
            COLLECTION
          </h2>
          <h3>Spring / Summer 2025</h3>
        </div>
        <div className="banner-box banner-box3">
          <h2>
            NEW TRENDY <br />
            PRINTS
          </h2>
          <h3>This Month's Arrivals</h3>
        </div>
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
