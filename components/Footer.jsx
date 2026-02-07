'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="section-p1">
      <div className="col">
        <h4>Contact</h4>
        <p>
          <strong>Address:</strong> Pico Rd., La Trinidad, Benguet
        </p>
        <p>
          <strong>Phone:</strong> (+63)919 723 3114
        </p>
        <p>
          <strong>Working Hours:</strong> 9:00 - 18:00, Mon - Sat
        </p>
        <div className="follow">
          <h4>Follow Us</h4>
          <div className="socials">
            <i className="fa-brands fa-facebook fa-lg"></i>
            <i className="fa-brands fa-square-x-twitter fa-lg"></i>
            <i className="fa-brands fa-instagram fa-lg"></i>
            <i className="fa-brands fa-pinterest fa-lg"></i>
            <i className="fa-brands fa-youtube fa-lg"></i>
          </div>
        </div>
      </div>
      <div className="col">
        <h4>About</h4>
        <a href="#">About Us</a>
        <a href="#">Delivery Information</a>
        <a href="#">Privacy Policy</a>
        <a href="#">Terms & Conditions</a>
        <a href="#">Contact Us</a>
      </div>
      <div className="col">
        <h4>My Account</h4>
        <a href="#">Sign In</a>
        <Link href="/cart">View Cart</Link>
        <a href="#">My Wishlist</a>
        <a href="#">Track My Order</a>
        <a href="#">Help</a>
      </div>
      <div className="col install">
        <h4>Install App</h4>
        <p>From App Store or Google Play</p>
        <div className="row">
          <img src="/img/pay/app.jpg" alt="App Store" />
          <img src="/img/pay/play.jpg" alt="Google Play" />
        </div>
        <p>Secured Payment Gateways</p>
        <img src="/img/pay/pay.png" alt="Payment Methods" />
      </div>

      <div className="copyright">
        <p>&copy;2025, Advanced Web Development - Ebes, Peniel</p>
      </div>
    </footer>
  );
}
