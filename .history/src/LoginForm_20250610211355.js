import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Import Link and useNavigate
import axios from 'axios'; // Import axios for API calls

const LOGIN_API_URL = 'http://localhost:8080/api/auth/login'; // REMINDER: Replace with your actual backend login endpoint

const LoginForm = ({ onLogin }) => { // Expect onLogin prop from App.js
    const [username, setUsername] = useState(''); // Changed from email to username as discussed for general login
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null); // Use null initially for no error
    const [loading, setLoading] = useState(false); // For loading state during API call
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true); // Set loading true when submission starts
        setError(null); // Clear previous errors

        try {
            // Make API call to your backend login endpoint
            const response = await axios.post(LOGIN_API_URL, {
                username: username, // Send username
                password: password,
            });

            // Assuming your backend returns a token and a user role upon successful login
            const { token, role } = response.data;

            // Call the onLogin function passed from App.js to update global auth state
            onLogin(token, role);

            // Redirect user based on their role
            if (role === 'ADMIN') {
                navigate('/admin/dashboard');
            } else if (role === 'MARKET_OWNER') {
                navigate('/owner/dashboard');
            } else if (role === 'CUSTOMER') {
                navigate('/customer/dashboard');
            } else {
                // Fallback for an unknown role or if role is missing
                console.warn('Unknown user role:', role, 'Redirecting to default dashboard.');
                navigate('/customer/dashboard'); // Or a generic dashboard
            }

        } catch (err) {
            console.error('Login error:', err);
            // Handle different error responses from backend
            if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message); // Use message from backend if available
            } else {
                setError('Login failed. Please check your credentials.'); // Generic error
            }
        } finally {
            setLoading(false); // Set loading false after API call finishes
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100 bg-light">
            <div className="card shadow-lg p-5 border-0 rounded-4" style={{ maxWidth: '450px', width: '100%' }}>
                <div className="text-center mb-4">
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/a/ab/Logo_TV_2015.png" // Replace with your actual logo path
                        alt="Logo"
                        className="mb-3"
                        style={{ maxWidth: '100px', borderRadius: '50%' }} // Added borderRadius for rounded logo
                    />
                    <h2 className="text-primary fw-bold">Welcome back!</h2> {/* Translated from Karibu tena! */}
                    <p className="text-muted">Log in to your account.</p> {/* Translated from Ingia kwenye akaunti yako. */}
                </div>

                {error && <div className="alert alert-danger text-center">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="usernameInput" className="form-label">Username</label> {/* Translated from Jina la Mtumiaji (Username) */}
                        <div className="input-group">
                            <span className="input-group-text"><i className="bi bi-person-fill"></i></span> {/* Bootstrap icon */}
                            <input
                                type="text" // Changed to text for username
                                className="form-control"
                                id="usernameInput"
                                placeholder="Enter your username" // Translated from Ingiza jina la mtumiaji
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="passwordInput" className="form-label">Password</label> {/* Translated from Neno la Siri */}
                        <div className="input-group">
                            <span className="input-group-text"><i className="bi bi-lock-fill"></i></span> {/* Bootstrap icon */}
                            <input
                                type="password"
                                className="form-control"
                                id="passwordInput"
                                placeholder="Enter your password" // Translated from Ingiza neno la siri
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>
                    <div className="d-grid gap-2 mb-3">
                        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Logging in... {/* Translated from Inaingia... */}
                                </>
                            ) : (
                                "Login" /* Translated from Ingia */
                            )}
                        </button>
                    </div>
                    <div className="text-center">
                        <Link to="/forgot-password" className="text-decoration-none me-3">Forgot Password?</Link> {/* Translated from Umesahau Neno la Siri? */}
                        <p className="mt-3">
                            Don't have an account? <Link to="/register-form" className="text-decoration-none">Register here</Link> {/* Translated from Hauna akaunti? Jisajili hapa */}
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginForm;