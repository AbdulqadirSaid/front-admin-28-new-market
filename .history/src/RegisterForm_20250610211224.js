import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

// REMINDER: Replace with your actual backend's customer registration endpoint.
// This endpoint is where the form data will be sent for a new customer registration.
const REGISTER_API_URL = 'http://localhost:8080/api/auth/register/customer'; 

const RegisterForm = () => {
    // State to manage form input values
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        // You can add more customer-specific fields here if your backend expects them,
        // e.g., fullName: '', phone: '', address: ''
    });

    // State for managing error messages from client-side validation or backend
    const [error, setError] = useState(null);

    // State for managing success messages after successful registration
    const [successMessage, setSuccessMessage] = useState(null);

    // State to indicate if the form is currently submitting (for loading spinner)
    const [loading, setLoading] = useState(false);

    // Hook to navigate to different routes programmatically
    const navigate = useNavigate();

    // Handler for changes in form input fields
    const handleChange = (e) => {
        // Update the formData state with the new value of the input field
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handler for form submission
    const handleSubmit = async (e) => {
        e.preventDefault(); // Prevent default browser form submission

        // Reset error and success messages before a new submission attempt
        setError(null);
        setSuccessMessage(null);
        setLoading(true); // Start loading state

        // Client-side validation: Check if password and confirmPassword match
        if (formData.password !== formData.confirmPassword) {
            setError('Password and confirmation do not match.'); 
            setLoading(false); // Stop loading state
            return; // Stop the submission process
        }

        try {
            // Destructure formData to separate confirmPassword (which shouldn't be sent to backend)
            // and gather the rest of the data into 'restOfFormData'.
            const { confirmPassword, ...restOfFormData } = formData;

            // Make an API call to your backend's customer registration endpoint.
            // The backend is responsible for setting the default role (e.g., 'CUSTOMER').
            const response = await axios.post(REGISTER_API_URL, restOfFormData);

            // If the request is successful, set a success message.
            setSuccessMessage('Registration successful! Please log in.'); 

            // Optionally, redirect to the login page after a short delay
            setTimeout(() => {
                navigate('/'); // Navigate to the root path (login page)
            }, 2000); // 2-second delay

        } catch (err) {
            console.error('Registration error:', err);
            // Handle specific error messages from the backend if available
            if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                // Fallback generic error message
                setError('Registration failed. Please try again.'); 
            }
        } finally {
            setLoading(false); // Always stop loading state, regardless of success or failure
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100 bg-light">
            <div className="card shadow-lg p-5 border-0 rounded-4" style={{ maxWidth: '500px', width: '100%' }}>
                <div className="text-center mb-4">
                    <h2 className="text-primary fw-bold">Register as a Customer</h2> 
                    <p className="text-muted">Fill out the form below to create a new account.</p> 
                </div>

                {/* Display error message if present */}
                {error && <div className="alert alert-danger text-center">{error}</div>}
                {/* Display success message if present */}
                {successMessage && <div className="alert alert-success text-center">{successMessage}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="username" className="form-label">Username</label> 
                        <input
                            type="text"
                            className="form-control"
                            id="username"
                            name="username" // Name attribute must match the formData key
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Choose a username" 
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="email" className="form-label">Email</label> 
                        <input
                            type="email"
                            className="form-control"
                            id="email"
                            name="email" // Name attribute must match the formData key
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email" 
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="password" className="form-label">Password</label> 
                        <input
                            type="password"
                            className="form-control"
                            id="password"
                            name="password" // Name attribute must match the formData key
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Set a password" 
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="confirmPassword" className="form-label">Confirm Password</label> 
                        <input
                            type="password"
                            className="form-control"
                            id="confirmPassword"
                            name="confirmPassword" // Name attribute must match the formData key
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Confirm password" 
                            required
                        />
                    </div>
                    <div className="d-grid gap-2 mb-3">
                        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                            {loading ? ( // Display loading spinner when submitting
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Registering... 
                                </>
                            ) : (
                                "Register" 
                            )}
                        </button>
                    </div>
                    <div className="text-center">
                        Already have an account? <Link to="/" className="text-decoration-none">Log in here</Link> 
                    </div>
                </form>
            </div>
        </div>
    );
};
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

// REMINDER: Replace with your actual backend's customer registration endpoint.
// This endpoint is where the form data will be sent for a new customer registration.
const REGISTER_API_URL = 'http://localhost:8080/api/auth/register/customer'; 

const RegisterForm = () => {
    // State to manage form input values
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        // You can add more customer-specific fields here if your backend expects them,
        // e.g., fullName: '', phone: '', address: ''
    });

    // State for managing error messages from client-side validation or backend
    const [error, setError] = useState(null);

    // State for managing success messages after successful registration
    const [successMessage, setSuccessMessage] = useState(null);

    // State to indicate if the form is currently submitting (for loading spinner)
    const [loading, setLoading] = useState(false);

    // Hook to navigate to different routes programmatically
    const navigate = useNavigate();

    // Handler for changes in form input fields
    const handleChange = (e) => {
        // Update the formData state with the new value of the input field
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handler for form submission
    const handleSubmit = async (e) => {
        e.preventDefault(); // Prevent default browser form submission

        // Reset error and success messages before a new submission attempt
        setError(null);
        setSuccessMessage(null);
        setLoading(true); // Start loading state

        // Client-side validation: Check if password and confirmPassword match
        if (formData.password !== formData.confirmPassword) {
            setError('Password and confirmation do not match.'); 
            setLoading(false); // Stop loading state
            return; // Stop the submission process
        }

        try {
            // Destructure formData to separate confirmPassword (which shouldn't be sent to backend)
            // and gather the rest of the data into 'restOfFormData'.
            const { confirmPassword, ...restOfFormData } = formData;

            // Make an API call to your backend's customer registration endpoint.
            // The backend is responsible for setting the default role (e.g., 'CUSTOMER').
            // Removed 'const response =' as its value wasn't used after assignment.
            await axios.post(REGISTER_API_URL, restOfFormData); 

            // If the request is successful, set a success message.
            setSuccessMessage('Registration successful! Please log in.'); 

            // Optionally, redirect to the login page after a short delay
            setTimeout(() => {
                navigate('/'); // Navigate to the root path (login page)
            }, 2000); // 2-second delay

        } catch (err) {
            console.error('Registration error:', err);
            // Handle specific error messages from the backend if available
            if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                // Fallback generic error message
                setError('Registration failed. Please try again.'); 
            }
        } finally {
            setLoading(false); // Always stop loading state, regardless of success or failure
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100 bg-light">
            <div className="card shadow-lg p-5 border-0 rounded-4" style={{ maxWidth: '500px', width: '100%' }}>
                <div className="text-center mb-4">
                    <h2 className="text-primary fw-bold">Register as a Customer</h2> 
                    <p className="text-muted">Fill out the form below to create a new account.</p> 
                </div>

                {/* Display error message if present */}
                {error && <div className="alert alert-danger text-center">{error}</div>}
                {/* Display success message if present */}
                {successMessage && <div className="alert alert-success text-center">{successMessage}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="username" className="form-label">Username</label> 
                        <input
                            type="text"
                            className="form-control"
                            id="username"
                            name="username" // Name attribute must match the formData key
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Choose a username" 
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="email" className="form-label">Email</label> 
                        <input
                            type="email"
                            className="form-control"
                            id="email"
                            name="email" // Name attribute must match the formData key
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email" 
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="password" className="form-label">Password</label> 
                        <input
                            type="password"
                            className="form-control"
                            id="password"
                            name="password" // Name attribute must match the formData key
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Set a password" 
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="confirmPassword" className="form-label">Confirm Password</label> 
                        <input
                            type="password"
                            className="form-control"
                            id="confirmPassword"
                            name="confirmPassword" // Name attribute must match the formData key
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Confirm password" 
                            required
                        />
                    </div>
                    <div className="d-grid gap-2 mb-3">
                        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                            {loading ? ( // Display loading spinner when submitting
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Registering... 
                                </>
                            ) : (
                                "Register" 
                            )}
                        </button>
                    </div>
                    <div className="text-center">
                        Already have an account? <Link to="/" className="text-decoration-none">Log in here</Link> 
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RegisterForm;
export default RegisterForm;