'use client';

import { useEffect, useState } from 'react';
import './Toast.css';

export default function Toast({ message, type = 'success', duration = 4000, onClose }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-content">
        {type === 'success' && <i className="fa-solid fa-check-circle"></i>}
        {type === 'error' && <i className="fa-solid fa-exclamation-circle"></i>}
        {type === 'info' && <i className="fa-solid fa-info-circle"></i>}
        <span>{message}</span>
      </div>
      <button 
        className="toast-close" 
        onClick={() => {
          setIsVisible(false);
          onClose?.();
        }}
      >
        <i className="fa-solid fa-xmark"></i>
      </button>
    </div>
  );
}
