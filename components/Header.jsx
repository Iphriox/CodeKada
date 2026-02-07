'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { registerUser, loginUser, logoutUser } from '@/lib/auth';
import Toast from './Toast';

export default function Header() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [registerRole, setRegisterRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [toast, setToast] = useState(null);

  // Listen for openLoginModal event from ProductModal
  useEffect(() => {
    const handleOpenLoginModal = () => {
      setShowLoginModal(true);
    };
    
    window.addEventListener('openLoginModal', handleOpenLoginModal);
    return () => window.removeEventListener('openLoginModal', handleOpenLoginModal);
  }, []);

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);
    try {
      const user = await loginUser(loginEmail, loginPassword);
      setIsLoggedIn(true);
      setUserName(user.name);
      setLoginEmail('');
      setLoginPassword('');
      setShowLoginModal(false);
      setToast({
        message: 'Login successful! Welcome back.',
        type: 'success',
      });
    } catch (error) {
      console.error('Login error:', error);
      const errorMsg = error.code === 'auth/user-not-found' 
        ? 'Email not found. Please register first.'
        : error.code === 'auth/wrong-password'
        ? 'Incorrect password. Please try again.'
        : 'Login failed: ' + error.message;
      setErrorMessage(errorMsg);
      setToast({
        message: errorMsg,
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle register
  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // Validation
    if (!registerName.trim()) {
      setErrorMessage('Please enter your full name');
      return;
    }
    if (!registerEmail.trim()) {
      setErrorMessage('Please enter your email');
      return;
    }
    if (registerPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters');
      return;
    }
    if (registerPassword !== registerConfirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }
    if (!registerRole) {
      setErrorMessage('Please select a role');
      return;
    }

    setLoading(true);
    try {
      const role = registerRole === 'admin' ? 'admin' : 'customer';
      const user = await registerUser(registerEmail, registerPassword, registerName, role);
      setIsLoggedIn(true);
      setUserName(user.name);
      setRegisterName('');
      setRegisterEmail('');
      setRegisterPassword('');
      setRegisterConfirmPassword('');
      setRegisterRole('');
      setShowRegisterModal(false);
      const roleLabel = role === 'admin' ? 'admin' : 'customer';
      setToast({
        message: `Account created successfully! Welcome as a ${roleLabel}.`,
        type: 'success',
      });
    } catch (error) {
      console.error('Register error:', error);
      setErrorMessage('Registration failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await logoutUser();
      setIsLoggedIn(false);
      setUserName('');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <>     {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <section id="header">
        <Link href="/">
          <img src="/img/Logo3.png" className="logo" alt="Verve Logo" />
        </Link>

        <div>
          <ul id="navbar">
            <li>
              <Link href="/" className="active">
                Home
              </Link>
            </li>
            <li>
              <Link href="/catalogue">Catalogue</Link>
            </li>
            <li>
              <a href="#" onClick={(e) => e.preventDefault()}>
                Blog
              </a>
            </li>
            <li>
              <a href="#" onClick={(e) => e.preventDefault()}>
                About
              </a>
            </li>
            <li>
              <a href="#" onClick={(e) => e.preventDefault()}>
                Contacts
              </a>
            </li>

            {!isLoggedIn ? (
              <li>
                <a
                  href="#"
                  id="account"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowLoginModal(true);
                    setErrorMessage('');
                  }}
                >
                  <i className="fa-solid fa-user fa-lg"></i>
                </a>
              </li>
            ) : (
              <li className="dropdown">
                <a href="#" className="dropdown-toggle">
                  <i className="fa-solid fa-user fa-lg"></i>
                  {userName}
                </a>
                <div className="dropdown-menu">
                  <a href="#" onClick={(e) => e.preventDefault()}>
                    My Profile
                  </a>
                  <Link href="/cart">My Orders</Link>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      handleLogout();
                    }}
                  >
                    Logout
                  </a>
                </div>
              </li>
            )}
          </ul>
        </div>
      </section>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="popup" style={{ display: 'flex' }} onClick={() => setShowLoginModal(false)}>
          <div className="form-box" id="login-form" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleLogin}>
              <h4><i className="fa-solid fa-sign-in-alt"></i> Login</h4>
              {errorMessage && <p style={{ color: 'red', fontSize: '12px' }}>{errorMessage}</p>}
              <input 
                type="email" 
                placeholder="Email Address" 
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required 
                disabled={loading}
              />
              <input 
                type="password" 
                placeholder="Password" 
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required 
                disabled={loading}
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In Now'}
              </button>
              <p>
                Don't have an account?{' '}
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowLoginModal(false);
                    setShowRegisterModal(true);
                    setErrorMessage('');
                  }}
                >
                  Create one here
                </a>
              </p>
            </form>
            <button
              id="close-login"
              onClick={() => setShowLoginModal(false)}
              title="Close"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
      )}

      {/* Register Modal */}
      {showRegisterModal && (
        <div className="popup-reg" style={{ display: 'flex' }} onClick={() => setShowRegisterModal(false)}>
          <div className="form-box" id="register-form" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleRegister}>
              <h4><i className="fa-solid fa-user"></i>Register</h4>
              {errorMessage && <p style={{ color: 'red', fontSize: '12px' }}>{errorMessage}</p>}
              <input 
                type="text" 
                placeholder="Full Name"
                value={registerName}
                onChange={(e) => setRegisterName(e.target.value)}
                required 
                disabled={loading}
              />
              <input 
                type="email" 
                placeholder="Email Address"
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
                required 
                disabled={loading}
              />
              <input 
                type="password" 
                placeholder="Password"
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                required 
                disabled={loading}
              />
              <input 
                type="password" 
                placeholder="Confirm Password"
                value={registerConfirmPassword}
                onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                required 
                disabled={loading}
              />
              <select 
                value={registerRole}
                onChange={(e) => setRegisterRole(e.target.value)}
                required
                disabled={loading}
              >
                <option value="">👥 Select Role</option>
                <option value="customer">Customer</option>
                <option value="admin">Administrator</option>
              </select>
              <button type="submit" id="reg-button" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
              <p>
                Already have an account?{' '}
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowRegisterModal(false);
                    setShowLoginModal(true);
                    setErrorMessage('');
                  }}
                >
                  Sign in here
                </a>
              </p>
            </form>
            <button
              id="close-reg"
              onClick={() => setShowRegisterModal(false)}
              title="Close"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
