import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const LOGIN_API_URL = 'http://localhost:8080/api/users/login';
const MARKETS_API_URL = 'http://localhost:8080/api/markets';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    try {
      // Step 1: Login user
      const response = await axios.post(LOGIN_API_URL, null, {
        params: { email, password },
      });

      const user = response.data;

      if (user && user.role) {
        // Save user info immediately
        localStorage.setItem('user', JSON.stringify(user));

        if (user.role === 'MARKET_OWNER') {
          // Step 2: Fetch all markets
          const marketsResponse = await axios.get(MARKETS_API_URL);
          const markets = marketsResponse.data;

          // Step 3: Find market where owner.id matches user.id
          const ownerMarket = markets.find(
            (market) => market.owner && market.owner.id === user.id
          );

          if (ownerMarket) {
            // Step 4: Store marketId in localStorage
            localStorage.setItem('marketId', ownerMarket.id);
            console.log('Market ID saved:', ownerMarket.id);
          } else {
            console.warn('No market found for this owner.');
          }
        }

        setSuccessMessage('Login successful! Redirecting...');

        setTimeout(() => {
          switch (user.role) {
            case 'ADMIN':
              navigate('/admin-dash');
              break;
            case 'MARKET_OWNER':
              navigate('/owner-dash');
              break;
            case 'CUSTOMER':
              navigate('/dashboard');
              break;
            default:
              navigate('/');
          }
        }, 1500);
      } else {
        setError('Login failed: invalid user data.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100 bg-light">
      <div className="card shadow-lg p-5 border-0 rounded-4" style={{ maxWidth: '450px', width: '100%' }}>
        <div className="text-center mb-4">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/a/ab/Logo_TV_2015.png"
            alt="Logo"
            className="mb-3"
            style={{ maxWidth: '100px', borderRadius: '50%' }}
          />
          <h2 className="text-primary fw-bold">Welcome back!</h2>
          <p className="text-muted">Log in to your account.</p>
        </div>

        {error && <div className="alert alert-danger text-center">{error}</div>}
        {successMessage && <div className="alert alert-success text-center">{successMessage}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="emailInput" className="form-label">Email</label>
            <div className="input-group">
              <span className="input-group-text"><i className="bi bi-envelope-fill"></i></span>
              <input
                type="email"
                className="form-control"
                id="emailInput"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="passwordInput" className="form-label">Password</label>
            <div className="input-group">
              <span className="input-group-text"><i className="bi bi-lock-fill"></i></span>
              <input
                type="password"
                className="form-control"
                id="passwordInput"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="d-grid gap-2 mb-3">
            <button type="submit" className="btn btn-primary btn-lg">
              Login
            </button>
          </div>

          <div className="text-center">
            <Link to="/forgot-password" className="text-decoration-none me-3">Forgot Password?</Link>
            <p className="mt-3">
              Don't have an account? <Link to="/register-form" className="text-decoration-none">Register here</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
