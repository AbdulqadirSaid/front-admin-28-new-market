import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const REGISTER_API_URL = 'http://localhost:8080/api/customers/upload';

const RegisterForm = () => {
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        email: '',
        phone: '',
        address: '',
        password: '',
        status: 'ACTIVE',
        images: null,
    });
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'images') {
            setFormData({ ...formData, images: files[0] });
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
            data.append('name', formData.name);
            data.append('username', formData.username);
            data.append('email', formData.email);
            data.append('phone', formData.phone);
            data.append('address', formData.address);
            data.append('password', formData.password);
            data.append('status', formData.status);
            if (formData.images) {
                data.append('images', formData.images);
            }

            const response = await axios.post(REGISTER_API_URL, data);
            setSuccessMessage(response.data);

            // Redirect to login after short delay
            setTimeout(() => {
                navigate('/login-form');
            }, 2000);

        } catch (err) {
            console.error('Registration error:', err);
            setError(
                err.response?.data || 'Registration failed. Please try again.'
            );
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
                        <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Username</label>
                        <input type="text" className="form-control" name="username" value={formData.username} onChange={handleChange} required />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Email</label>
                        <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Phone</label>
                        <input type="text" className="form-control" name="phone" value={formData.phone} onChange={handleChange} />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Address</label>
                        <input type="text" className="form-control" name="address" value={formData.address} onChange={handleChange} />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Password</label>
                        <input type="password" className="form-control" name="password" value={formData.password} onChange={handleChange} required />
                    </div>

                    <div className="mb-4">
                        <label className="form-label">Profile Image</label>
                        <input type="file" className="form-control" name="images" accept="image/*" onChange={handleChange} />
                    </div>

                    <div className="d-grid gap-2 mb-3">
                        <button type="submit" className="btn btn-success btn-lg">Register</button>
                    </div>

                    <div className="text-center">
                        <p>
                            Already have an account?{' '}
                            <Link to="/login-form" className="text-decoration-none">Login here</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RegisterForm;
