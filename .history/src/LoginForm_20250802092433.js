import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const LOGIN_API_URL = 'http://localhost:8080/api/auth/login';

const LoginForm = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(null);
        setSuccessMessage(null);

        try {
            const response = await axios.post(LOGIN_API_URL, {
                username,
                password,
            });

            const { id, name, email, role } = response.data;

            // Store common user data
            localStorage.setItem('user', JSON.stringify({ id, name, email, role }));

            // Store marketOwnerId separately if role is MARKET_OWNER
            if (role === 'MARKET_OWNER') {
                localStorage.setItem('marketOwnerId', id);
            }

            // Show success message
            setSuccessMessage('Login successful! Redirecting...');

            // Short delay before redirect (1.5s)
            setTimeout(() => {
                switch (role) {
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
                        console.warn('Unknown user role:', role);
                        navigate('/');
                }
            }, 1500);

        } catch (err) {
            console.error('Login error:', err);
            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError('Login failed. Please check your credentials.');
            }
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
                        <label htmlFor="usernameInput" className="form-label">Username</label>
                        <div className="input-group">
                            <span className="input-group-text"><i className="bi bi-person-fill"></i></span>
                            <input
                                type="text"
                                className="form-control"
                                id="usernameInput"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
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
