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
    <div className="flex justify-center items-center min-h-screen bg-gray-100 font-[Inter] p-4">
      <div className="bg-white shadow-lg p-8 rounded-2xl w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-indigo-700 mr-2">
              <path d="M2.25 2.25a.75.75 0 0 0 0 1.5h1.386c.17 0 .318.114.362.278l2.558 9.592a3.75 3.75 0 0 0 3.694 2.46l4.628.243a2.75 2.75 0 0 0 2.706-3.725L15.18 5.403C15.014 4.882 14.482 4.5 13.91 4.5h-8.85a.75.75 0 0 1-.75-.75V2.25a.75.75 0 0 0-1.5 0ZM7.5 16.5h8.25V18h-8.25a3 3 0 0 1-3-3v-2.25h1.5v2.25a1.5 1.5 0 0 0 1.5 1.5Zm7.896 1.875a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Zm2.25 0a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z" />
            </svg>
            <h1 className="text-3xl font-bold">
              <span className="text-green-600">NEW</span>
              <span className="text-indigo-700">MARKET</span>
            </h1>
          </div>
          <h2 className="text-xl font-semibold text-gray-800">Welcome back!</h2>
          <p className="text-sm text-indigo-600">Sign in to your account</p>
        </div>

        {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded-lg">{error}</div>}
        {successMessage && <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-lg">{successMessage}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="emailInput" className="block text-sm font-medium text-indigo-600 mb-1">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.58-5.36a3 3 0 0 0-3.84 0L1.5 8.67Z" />
                  <path d="M19.5 9.75l-8.916 5.572a3 3 0 0 1-3.168 0L4.5 9.75" />
                </svg>
              </span>
              <input
                type="email"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600 transition duration-150 ease-in-out"
                id="emailInput"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="passwordInput" className="block text-sm font-medium text-indigo-600 mb-1">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 0 0-5.25 5.25v3a3 3 0 0 0-3 3v6.75a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6.75a3 3 0 0 0-3-3v-3c0-2.9-2.35-5.25-5.25-5.25Zm3.75 8.25v-3a3.75 3.75 0 1 0-7.5 0v3h7.5Z" clipRule="evenodd" />
                </svg>
              </span>
              <input
                type="password"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600 transition duration-150 ease-in-out"
                id="passwordInput"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="d-grid gap-2 mb-3">
            <button type="submit" className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 transition duration-150 ease-in-out transform hover:scale-[1.01]">
              Login
            </button>
          </div>

          <div className="text-center">
            <Link to="/forgot-password" className="text-green-600 font-bold hover:text-green-700 transition duration-150 ease-in-out">Forgot Password?</Link>
            <p className="mt-3 text-gray-600">
              Don't have an account? <Link to="/register-form" className="text-green-600 font-bold hover:text-green-700 transition duration-150 ease-in-out">Register here</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
