import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_BASE_URL = "http://localhost:8080/api/market-owners";

const EditMarketOwner = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        password: "",
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOwner = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/${id}`);
                const data = response.data;

                setFormData({
                    fullName: data.fullName || "",
                    email: data.email || "",
                    phone: data.phone || "",
                    address: data.address || "",
                    password: "", // Always clear password for security
                });
            } catch (err) {
                console.error("Error fetching owner:", err);
                alert("Failed to load market owner data.");
            } finally {
                setLoading(false);
            }
        };

        fetchOwner();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.fullName?.trim()) newErrors.fullName = "Full Name is required";
        if (!formData.email?.trim()) newErrors.email = "Email is required";
        else if (!/^\S+@\S+\.\S+$/.test(formData.email))
            newErrors.email = "Invalid email format";
        if (!formData.phone?.trim()) newErrors.phone = "Phone is required";
        if (!formData.password?.trim()) newErrors.password = "Password is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsSubmitting(true);

        try {
            // Create a URLSearchParams object to format the data for the backend's @RequestParam
            const params = new URLSearchParams();
            params.append('fullName', formData.fullName);
            params.append('phone', formData.phone);
            params.append('address', formData.address);
            params.append('email', formData.email);
            if (formData.password) {
                params.append('password', formData.password);
            }

            // Send a PUT request with the data in the URL query string
            await axios.put(`${API_BASE_URL}/${id}?${params.toString()}`);

            alert("Market owner updated successfully!");
            // This is the corrected line to navigate back to the list
            navigate(`/market-owners`); 
        } catch (error) {
            console.error("Error updating owner:", error);
            alert(
                error.response?.data || "Failed to update market owner. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="text-center py-5">Loading...</div>;

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar userRole="Admin" />
                <main className="flex-grow-1 p-3">
                    <div className="container-fluid">
                        <div className="card shadow">
                            <div className="card-header py-3 d-flex justify-content-between align-items-center">
                                <h5 className="m-0 font-weight-bold">Edit Market Owner</h5>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => navigate(-1)}
                                >
                                    Back
                                </button>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSubmit}>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Full Name*</label>
                                            <input
                                                type="text"
                                                className={`form-control ${
                                                    errors.fullName ? "is-invalid" : ""
                                                }`}
                                                name="fullName"
                                                value={formData.fullName}
                                                onChange={handleChange}
                                            />
                                            {errors.fullName && (
                                                <div className="invalid-feedback">
                                                    {errors.fullName}
                                                </div>
                                            )}
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Email*</label>
                                            <input
                                                type="email"
                                                className={`form-control ${
                                                    errors.email ? "is-invalid" : ""
                                                }`}
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                            />
                                            {errors.email && (
                                                <div className="invalid-feedback">
                                                    {errors.email}
                                                </div>
                                            )}
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Phone*</label>
                                            <input
                                                type="tel"
                                                className={`form-control ${
                                                    errors.phone ? "is-invalid" : ""
                                                }`}
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                            />
                                            {errors.phone && (
                                                <div className="invalid-feedback">
                                                    {errors.phone}
                                                </div>
                                            )}
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Address</label>
                                            <textarea
                                                className="form-control"
                                                name="address"
                                                rows="3"
                                                value={formData.address}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Password*</label>
                                            <input
                                                type="password"
                                                className="form-control"
                                                name="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <button
                                            type="submit"
                                            className="btn btn-primary me-2"
                                            disabled={isSubmitting}
                                        >
                                            {isSubmitting ? "Saving..." : "Save Changes"}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => navigate(-1)}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
            <Footer />
        </div>
    );
};

export default EditMarketOwner;