import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const REGISTER_API_URL = 'http://localhost:8080/api/auth/register';

const RegisterForm = () => {
    const [formData, setFormData] = useState({
        fullname: '',
        phone: '',
        address: '',
        email: '',
        password: '',
        image: null,a
    });

    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'image') {
            setFormData({ ...formData, image: files[0] });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);

        try {
            const data = new FormData();
            data.append('fullname', formData.fullname);
            data.append('phone', formData.phone);
            data.append('address', formData.address);
            data.append('email', formData.email);
            if (formData.image) {
                data.append('image', formData.image); // backend should receive as `image`
            }

            const response = await axios.post(
                `${REGISTER_API_URL}?password=${encodeURIComponent(formData.password)}`,
                data,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            setSuccessMessage(response.data);
            setTimeout(() => {
                navigate('/');
            }, 2000);

        } catch (err) {
            console.error('Registration error:', err);
            const message = err.response?.data || 'Registration failed. Please try again.';
            setError(message);
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100 bg-light">
            <div className="card shadow-lg p-5 border-0 rounded-4" style={{ maxWidth: '500px', width: '100%' }}>
                <div className="text-center mb-4">
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/a/ab/Logo_TV_2015.png"
                        alt="Logo"
                        style={{ maxWidth: '100px', borderRadius: '50%' }}
                        className="mb-3"
                    />
                    <h2 className="text-success fw-bold">Create Account</h2>
                    <p className="text-muted">Register as a customer below.</p>
                </div>

                {error && <div className="alert alert-danger text-center">{error}</div>}
                {successMessage && <div className="alert alert-success text-center">{successMessage}</div>}

                <form onSubmit={handleSubmit} encType="multipart/form-data">
                    <div className="mb-3">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            className="form-control"
                            name="fullname"
                            value={formData.fullname}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Phone</label>
                        <input
                            type="text"
                            className="form-control"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Address</label>
                        <input
                            type="text"
                            className="form-control"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-control"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-control"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="form-label">Profile Image</label>
                        <input
                            type="file"
                            className="form-control"
                            name="image"
                            accept="image/*"
                            onChange={handleChange}
                        />
                    </div>

                    <div className="d-grid gap-2 mb-3">
                        <button type="submit" className="btn btn-success btn-lg">Register</button>
                    </div>

                    <div className="text-center">
                        <p>
                            Already have an account?{' '}
                            <Link to="/" className="text-decoration-none">Login here</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RegisterForm;
