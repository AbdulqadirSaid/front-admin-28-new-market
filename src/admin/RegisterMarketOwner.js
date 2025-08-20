import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const REGISTER_API_URL = 'http://localhost:8080/api/market-owners/register-market-owner';

const RegisterMarketOwnerForm = () => {
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        address: '',
        email: '',
        password: '',
        // ✅ The role is now explicitly included in the form data
        role: 'MARKET_OWNER' 
    });

    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);

        try {
            // The formData object now correctly contains all the required fields.
            const response = await axios.post(REGISTER_API_URL, formData);
            
            setSuccessMessage('Market owner registered successfully!');
            console.log("Registration successful:", response.data);

            setTimeout(() => {
                navigate('/manage-market-owners');
            }, 2000);

        } catch (err) {
            console.error('Registration error:', err);
            let errorMessage = 'Registration failed. Please try again.';
            
            if (err.response) {
                // The server responded with an error, extract the message
                errorMessage = err.response.data.message || err.response.data || errorMessage;
            } else if (err.request) {
                // The request was made but no response was received
                errorMessage = 'Network error: No response from server. Check your connection.';
            } else {
                // Something else happened
                errorMessage = `Error: ${err.message}`;
            }
            
            setError(errorMessage);
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar />
                <div className="container py-4">
                    <div className="card shadow-lg p-5 border-0 rounded-4 mx-auto" style={{ maxWidth: '600px' }}>
                        <div className="text-center mb-4">
                            <h2 className="text-success fw-bold">Register Market Owner</h2>
                            <p className="text-muted">Fill in the details for the new market owner.</p>
                        </div>
                        {error && <div className="alert alert-danger text-center">{error}</div>}
                        {successMessage && <div className="alert alert-success text-center">{successMessage}</div>}
                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label className="form-label">Full Name</label>
                                <input type="text" className="form-control" name="fullName" value={formData.fullName} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Phone</label>
                                <input type="text" className="form-control" name="phone" value={formData.phone} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Address</label>
                                <input type="text" className="form-control" name="address" value={formData.address} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Email</label>
                                <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required />
                            </div>
                            <div className="mb-4">
                                <label className="form-label">Password</label>
                                <input type="password" className="form-control" name="password" value={formData.password} onChange={handleChange} required />
                            </div>
                            <div className="d-grid gap-2 mb-3">
                                <button type="submit" className="btn btn-success btn-lg">Register</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default RegisterMarketOwnerForm;