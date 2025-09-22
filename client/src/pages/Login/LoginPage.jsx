// client/src/pages/Login/LoginPage.jsx

import React, { useState } from 'react';
import './LoginPage.css';
// Import Firebase auth functions
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

const LoginPage = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      const auth = getAuth();
      // 1. Sign in on the client-side with Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Get the secure ID Token from the user
      const idToken = await user.getIdToken();

      // 3. Send THIS TOKEN to your backend for verification
      const response = await fetch('http://localhost:3001/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idToken: idToken }), // Send the token, not the password
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Server verification failed');
      }
      
      console.log('Backend verification successful:', data);
      onLoginSuccess(data); // Pass the user data up to App.jsx

    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleSubmit} className="login-form">
        <h2>Nano Heal Login</h2>
        <div className="input-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>
        <div className="input-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>
        {error && <p className="error-message">{error}</p>}
        <button type="submit" className="login-button">Login</button>
      </form>
    </div>
  );
};

export default LoginPage;