import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // To redirect after successful submission

const API_BASE_URL = 'http://localhost:8080/api/market-owners';

const AddMarketOwnerForm = () => {
    const navigate = useNavigate(); // Hook to navigate programmatically

    const [formData, setFormData] = useState({
        name: '',
        username: '',
        email: '',
        phone: '',
        market: '',
        status: 'Active', // Default to Active
        joinedDate: '', // Will be set to current date or chosen by user
        lastLogin: '', // Will be set to current date/time
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        // Client-side validation (basic example)
        if (!formData.name || !formData.username || !formData.email || !formData.phone || !formData.market) {
            setError('Please fill in all required fields: Name, Username, Email, Phone, and Market.');
            setLoading(false);
            return;
        }

        // Prepare data for submission, ensuring date/time formats
        const dataToSubmit = {
            ...formData,
            joinedDate: formData.joinedDate || new Date().toISOString().slice(0, 10), // Use form date or current date
            lastLogin: formData.lastLogin || new Date().toISOString(), // Use form datetime or current datetime
        };

        try {
            const response = await axios.post(API_BASE_URL, dataToSubmit);
            console.log('New Market Owner Added:', response.data);
            setSuccess(true);
            setFormData({ // Reset form after successful submission
                name: '',
                username: '',
                email: '',
                phone: '',
                market: '',
                status: 'Active',
                joinedDate: '',
                lastLogin: '',
            });
            alert('Market Owner added successfully!');
            navigate('/admin/manage-market-owners'); // Redirect to the list view
        } catch (err) {
            console.error('Error adding market owner:', err);
            setError('Failed to add market owner. Please check your input and try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <div className="card shadow-lg p-4 bg-white border-0 rounded-4">
                <h2 className="mb-4 text-primary fw-bold"><i className="bi bi-person-plus-fill me-3"></i>Add New Market Owner</h2>
                <p className="mb-4 text-muted">Fill out the form below to create a new market owner account.</p>

                {error && <div className="alert alert-danger">{error}</div>}
                {success && <div className="alert alert-success">Market Owner added successfully! Redirecting...</div>}

                <form onSubmit={handleSubmit}>
                    <div className="row g-3 mb-3">
                        <div className="col-md-6">
                            <label htmlFor="name" className="form-label">Full Name <span className="text-danger">*</span></label>
                            <input
                                type="text"
                                className="form-control"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="col-md-6">
                            <label htmlFor="username" className="form-label">Username <span className="text-danger">*</span></label>
                            <input
                                type="text"
                                className="form-control"
                                id="username"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="row g-3 mb-3">
                        <div className="col-md-6">
                            <label htmlFor="email" className="form-label">Email <span className="text-danger">*</span></label>
                            <input
                                type="email"
                                className="form-control"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="example@domain.com"
                                required
                            />
                        </div>
                        <div className="col-md-6">
                            <label htmlFor="phone" className="form-label">Phone <span className="text-danger">*</span></label>
                            <input
                                type="tel" // Use tel type for phone numbers
                                className="form-control"
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+255XXXXXXXXX"
                                required
                            />
                        </div>
                    </div>

                    <div className="row g-3 mb-3">
                        <div className="col-md-6">
                            <label htmlFor="market" className="form-label">Managed Market <span className="text-danger">*</span></label>
                            <input
                                type="text"
                                className="form-control"
                                id="market"
                                name="market"
                                value={formData.market}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="col-md-6">
                            <label htmlFor="status" className="form-label">Status</label>
                            <select
                                className="form-select"
                                id="status"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                                <option value="Pending">Pending</option>
                            </select>
                        </div>
                    </div>

                    <div className="row g-3 mb-4">
                        <div className="col-md-6">
                            <label htmlFor="joinedDate" className="form-label">Joined Date</label>
                            <input
                                type="date"
                                className="form-control"
                                id="joinedDate"
                                name="joinedDate"
                                value={formData.joinedDate}
                                onChange={handleChange}
                            />
                            <small className="form-text text-muted">Leave blank to use current date.</small>
                        </div>
                        <div className="col-md-6">
                            <label htmlFor="lastLogin" className="form-label">Last Login</label>
                            <input
                                type="datetime-local"
                                className="form-control"
                                id="lastLogin"
                                name="lastLogin"
                                value={formData.lastLogin}
                                onChange={handleChange}
                            />
                            <small className="form-text text-muted">Leave blank to use current date and time.</small>
                        </div>
                    </div>

                    <div className="d-flex justify-content-end gap-2">
                        <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/manage-market-owners')}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Adding...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-save me-2"></i>Add Market Owner
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddMarketOwnerForm;