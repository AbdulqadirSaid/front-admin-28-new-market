import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const REGISTER_API_URL = 'http://localhost:8080/api/auth/register/customer'; // REMINDER: Your backend's customer registration endpoint

const RegisterForm = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        // Add other customer-specific fields if needed, e.g., fullName, phone
    });
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setLoading(true);

        if (formData.password !== formData.confirmPassword) {
            setError('Neno la siri na uthibitisho wake haulingani.');
            setLoading(false);
            return;
        }

        try {
            // Only send username, email, and password for registration
            // REMOVED: dataToSubmit.role = 'CUSTOMER';
            const { confirmPassword, ...dataToSubmit } = formData;

            const response = await axios.post(REGISTER_API_URL, dataToSubmit);

            setSuccessMessage('Usajili umefanikiwa! Tafadhali ingia.');
            // Optionally, clear the form or redirect after a short delay
            setTimeout(() => {
                navigate('/'); // Redirect to login page after successful registration
            }, 2000);

        } catch (err) {
            console.error('Registration error:', err);
            if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError('Usajili umeshindwa. Jaribu tena.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100 bg-light">
            <div className="card shadow-lg p-5 border-0 rounded-4" style={{ maxWidth: '500px', width: '100%' }}>
                <div className="text-center mb-4">
                    <h2 className="text-primary fw-bold">Jisajili kama Mteja</h2>
                    <p className="text-muted">Jaza fomu hapa chini kuunda akaunti mpya.</p>
                </div>

                {error && <div className="alert alert-danger text-center">{error}</div>}
                {successMessage && <div className="alert alert-success text-center">{successMessage}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="username" className="form-label">Jina la Mtumiaji</label>
                        <input
                            type="text"
                            className="form-control"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Chagua jina la mtumiaji"
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="email" className="form-label">Barua Pepe</label>
                        <input
                            type="email"
                            className="form-control"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Ingiza barua pepe yako"
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="password" className="form-label">Neno la Siri</label>
                        <input
                            type="password"
                            className="form-control"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Weka neno la siri"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="confirmPassword" className="form-label">Thibitisha Neno la Siri</label>
                        <input
                            type="password"
                            className="form-control"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Thibitisha neno la siri"
                            required
                        />
                    </div>
                    <div className="d-grid gap-2 mb-3">
                        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Inasajili...
                                </>
                            ) : (
                                "Jisajili"
                            )}
                        </button>
                    </div>
                    <div className="text-center">
                        Tayari una akaunti? <Link to="/" className="text-decoration-none">Ingia hapa</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RegisterForm;