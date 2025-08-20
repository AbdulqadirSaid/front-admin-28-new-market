import React, { useState } from 'react';

// The main App component that handles routing and state
export default function App() {
  const [currentPage, setCurrentPage] = useState('login');
  
  // This function simulates navigation by changing the component to render
  const navigateTo = (page) => {
    setCurrentPage(page);
  };
  
  // A simple Switch/Case to render the correct component based on currentPage state
  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return <LoginForm navigateTo={navigateTo} />;
      case 'forgot-password':
        return <ResetPasswordForm navigateTo={navigateTo} />;
      case 'register':
        return <RegisterForm navigateTo={navigateTo} />;
      default:
        return <LoginForm navigateTo={navigateTo} />;
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center p-4 font-[Inter]">
      {renderPage()}
    </div>
  );
}

// Login Form Component
const LoginForm = ({ navigateTo }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsLoading(true);

    const LOGIN_API_URL = 'http://localhost:8080/api/users/login';
    const MARKETS_API_URL = 'http://localhost:8080/api/markets';

    try {
      // Step 1: Login user
      const response = await fetch(`${LOGIN_API_URL}?email=${email}&password=${password}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Login failed. Please check your credentials.');
      }
      
      const user = await response.json();

      if (user && user.role) {
        // Save user info
        localStorage.setItem('user', JSON.stringify(user));

        if (user.role === 'MARKET_OWNER') {
          // Step 2: Fetch all markets and find the owner's market
          const marketsResponse = await fetch(MARKETS_API_URL);
          const markets = await marketsResponse.json();
          const ownerMarket = markets.find(
            (market) => market.owner && market.owner.id === user.id
          );

          if (ownerMarket) {
            localStorage.setItem('marketId', ownerMarket.id);
            console.log('Market ID saved:', ownerMarket.id);
          } else {
            console.warn('No market found for this owner.');
          }
        }
        setSuccessMessage('Login successful! Redirecting...');
        
        // This is a placeholder for actual navigation
        setTimeout(() => {
          console.log(`User logged in as ${user.role}. Navigating to dashboard.`);
          // In a real app, you would navigate to the appropriate dashboard here.
          // For this example, we'll just log it.
          setIsLoading(false);
        }, 1500);
      } else {
        throw new Error('Login failed: invalid user data.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 transform transition-transform duration-500 ease-in-out hover:scale-[1.01] border-t-8 border-indigo-600">
      <div className="flex flex-col items-center mb-6">
        <div className="flex items-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-indigo-700 mr-2">
            <path d="M2.25 2.25a.75.75 0 0 0 0 1.5h1.386c.17 0 .318.114.362.278l2.558 9.592a3.75 3.75 0 0 0 3.694 2.46l4.628.243a2.75 2.75 0 0 0 2.706-3.725L15.18 5.403C15.014 4.882 14.482 4.5 13.91 4.5h-8.85a.75.75 0 0 1-.75-.75V2.25a.75.75 0 0 0-1.5 0ZM7.5 16.5h8.25V18h-8.25a3 3 0 0 1-3-3v-2.25h1.5v2.25a1.5 1.5 0 0 0 1.5 1.5Zm7.896 1.875a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Zm2.25 0a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z" />
          </svg>
          <h1 className="text-3xl font-bold">
            <span className="text-green-600">NEW</span>
            <span className="text-indigo-700">MARKET</span>
          </h1>
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mt-2">Welcome Back</h2>
        <p className="text-sm text-indigo-600">Sign in to your account</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="email" className="block text-sm font-medium text-indigo-600 mb-1">
            Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.58-5.36a3 3 0 0 0-3.84 0L1.5 8.67Z" />
                <path d="M19.5 9.75l-8.916 5.572a3 3 0 0 1-3.168 0L4.5 9.75" />
              </svg>
            </span>
            <input
              type="email"
              id="email"
              placeholder="Enter your email"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600 transition duration-150 ease-in-out"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="password" className="block text-sm font-medium text-indigo-600 mb-1">
            Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 0 0-5.25 5.25v3a3 3 0 0 0-3 3v6.75a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6.75a3 3 0 0 0-3-3v-3c0-2.9-2.35-5.25-5.25-5.25Zm3.75 8.25v-3a3.75 3.75 0 1 0-7.5 0v3h7.5Z" clipRule="evenodd" />
              </svg>
            </span>
            <input
              type="password"
              id="password"
              placeholder="Enter your password"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600 transition duration-150 ease-in-out"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-between mb-6 text-sm">
          <div className="flex items-center">
            <input type="checkbox" id="remember-me" className="h-4 w-4 text-green-600 rounded border-gray-300 focus:ring-green-600" />
            <label htmlFor="remember-me" className="ml-2 text-green-600">
              Remember me
            </label>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('forgot-password')}
            className="text-green-600 hover:text-green-700 font-medium transition duration-150 ease-in-out"
          >
            Forgot password?
          </button>
        </div>

        {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded-lg" role="alert">{error}</div>}
        {successMessage && <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-lg" role="alert">{successMessage}</div>}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 transition duration-150 ease-in-out transform hover:scale-[1.01]"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Logging in...
            </div>
          ) : (
            'LOGIN'
          )}
        </button>

        <div className="text-center mt-6">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => navigateTo('register')}
              className="text-green-600 font-bold hover:text-green-700 transition duration-150 ease-in-out"
            >
              Create Account
            </button>
          </p>
        </div>
      </form>
    </div>
  );
};

// Reset Password Form Component
const ResetPasswordForm = ({ navigateTo }) => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsLoading(true);

    const RESET_API_URL = 'http://localhost:8080/api/auth/reset-password';

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`${RESET_API_URL}?email=${email}&newPassword=${newPassword}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Password reset failed. Please try again.');
      }

      const message = await response.text();
      setSuccessMessage(message);

      setTimeout(() => {
        navigateTo('login');
      }, 2000);
    } catch (err) {
      console.error('Reset password error:', err);
      setError(err.message || 'Password reset failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 transform transition-transform duration-500 ease-in-out hover:scale-[1.01] border-t-8 border-indigo-600">
      <div className="flex flex-col items-center mb-6">
        <h2 className="text-2xl font-bold text-indigo-700 mb-2">Reset Password</h2>
        <p className="text-sm text-indigo-600">Enter your email and new password.</p>
      </div>

      {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded-lg" role="alert">{error}</div>}
      {successMessage && <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-lg" role="alert">{successMessage}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-indigo-600 mb-1">Email</label>
          <input
            type="email"
            className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-indigo-600 mb-1">New Password</label>
          <input
            type="password"
            className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-indigo-600 mb-1">Confirm New Password</label>
          <input
            type="password"
            className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 transition duration-150 ease-in-out transform hover:scale-[1.01]"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Resetting...
            </div>
          ) : (
            'Reset Password'
          )}
        </button>
      </form>
      <div className="text-center mt-6">
        <button
          type="button"
          onClick={() => navigateTo('login')}
          className="text-green-600 font-bold hover:text-green-700 transition duration-150 ease-in-out"
        >
          Back to Login
        </button>
      </div>
    </div>
  );
};

// Register Form Component
const RegisterForm = ({ navigateTo }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const REGISTER_API_URL = 'http://localhost:8080/api/customers/add';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      const payload = {
        fullName: formData.fullName,
        phone: formData.phone,
        address: formData.address,
        email: formData.email,
        password: formData.password,
        role: "CUSTOMER"
      };

      const response = await fetch(REGISTER_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Registration failed. Please try again.');
      }

      setSuccessMessage("Registration successful!");
      setTimeout(() => {
        navigateTo('login');
      }, 2000);
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-8 transform transition-transform duration-500 ease-in-out hover:scale-[1.01] border-t-8 border-indigo-600">
      <div className="flex flex-col items-center mb-6">
        <h2 className="text-2xl font-bold text-indigo-700">Create Account</h2>
        <p className="text-sm text-indigo-600">Register as a customer below.</p>
      </div>

      {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded-lg" role="alert">{error}</div>}
      {successMessage && <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-lg" role="alert">{successMessage}</div>}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-indigo-600 mb-1">Full Name</label>
            <input
              type="text"
              className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-indigo-600 mb-1">Phone</label>
            <input
              type="text"
              className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-indigo-600 mb-1">Address</label>
            <input
              type="text"
              className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-indigo-600 mb-1">Email</label>
            <input
              type="email"
              className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-indigo-600 mb-1">Password</label>
          <input
            type="password"
            className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-green-600 focus:border-green-600"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 transition duration-150 ease-in-out transform hover:scale-[1.01]"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Registering...
            </div>
          ) : (
            'REGISTER'
          )}
        </button>

        <div className="text-center mt-6">
          <p className="text-gray-600">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigateTo('login')}
              className="text-green-600 font-bold hover:text-green-700 transition duration-150 ease-in-out"
            >
              Login here
            </button>
          </p>
        </div>
      </form>
    </div>
  );
};
