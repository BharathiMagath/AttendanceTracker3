// src/StudentLoginForm.js

import React, { useState } from 'react';
// This component relies on styles in HomePage.css for the modal and card appearance

const StudentLoginForm = ({ onClose }) => {
  const [email, setEmail] = useState(''); // Changed from username to email
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    
    // Simple placeholder logic
    // Using simple checks for now, but a real app would use context or API calls
    if (email === 'bharathi@college.com' && password === 'password') {
      setMessage('Login Successful! Redirecting...');
      setTimeout(() => {
        onClose(); 
      }, 1500);
    } else {
      setMessage('Invalid email or password. Please try again.');
    }
  };

  return (
    // Modal Overlay Wrapper (position: fixed)
    <div className="modal-overlay" onClick={onClose}>
      {/* Modal Content - stop clicks inside from closing the modal */}
      <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
        
        {/* Close button (x) in the top right corner */}
        <button className="close-btn" onClick={onClose}>&times;</button>
        
        <h3 className="modal-title">Login</h3>
        <p className="modal-message" style={{color: message.includes('Successful') ? 'green' : 'red'}}>
          {message}
        </p>
        
        <form onSubmit={handleLogin} className="modal-form">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          <button type="submit" className="modal-login-btn">
            Login
          </button>
        </form>

        <div className="modal-footer">
            <span>Don't have an account?</span>
            <button className="modal-signup-btn">Sign Up</button>
        </div>

      </div>
    </div>
  );
};

export default StudentLoginForm;