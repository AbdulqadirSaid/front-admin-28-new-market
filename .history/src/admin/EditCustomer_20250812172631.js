import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/customers";

const EditCustomer = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [customer, setCustomer] = useState({
       fullName: "",
        email: "",
        phone: "",
        address: "",
        username: "",
        password: "",
        status: "Active",
        role: "CUSTOMER",
        images: null, // optional: current image base64 string
    });
    const [imageFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    // Fetch customer data on mount
    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/${id}`);
                setCustomer(response.data);
            } catch (error) {
                toast.error("Failed to load customer data");
            } finally {
                setFetching(false);
            }
        };
        fetchCustomer();
    }, [id]);

    // Handle input change
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setCustomer((prev) => ({ ...prev, [name]: value }));
    };

    // Handle new image selection
    const handleImageChange = (e) => {
        setImageFile(e.target.files[0]);
    };

    // Submit form with multipart/form-data
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const formData = new FormData();
            const { images, ...customerData } = customer; // Exclude images from customerData

            // Append customer data as JSON
            Object.keys(customerData).forEach((key) => {
                formData.append(key, customerData[key]);
            });

            // Append image file if selected
            if (imageFile) {
                formData.append("images", imageFile);
            }

            // Use PATCH method to update customer
            await axios.patch(`${API_BASE_URL}/update/${id}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            // Display success toast notification
            toast.success("Customer updated successfully!");
            navigate("/manage-customers");
        } catch (error) {
            console.error("Update failed:", error);
            toast.error("Failed to update customer");
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return <div className="text-center mt-4">Loading customer data...</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar userRole="Admin" />
                <main className="flex-grow-1 p-3">
                    <div className="container">
                        <h3 className="mb-4">Edit Customer</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label htmlFor="name" className="form-label">Name</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        className="form-control"
                                        value={customer.name || ""}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="email" className="form-label">Email</label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        className="form-control"
                                        value={customer.email || ""}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="phone" className="form-label">Phone</label>
                                    <input
                                        type="tel"
                                        id="phone"
                                        name="phone"
                                        className="form-control"
                                        value={customer.phone || ""}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="address" className="form-label">Address</label>
                                    <input
                                        type="text"
                                        id="address"
                                        name="address"
                                        className="form-control"
                                        value={customer.address || ""}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="username" className="form-label">Username</label>
                                    <input
                                        type="text"
                                        id="username"
                                        name="username"
                                        className="form-control"
                                        value={customer.username || ""}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="password" className="form-label">Password</label>
                                    <input
                                        type="password"
                                        id="password"
                                        name="password"
                                        className="form-control"
                                        value={customer.password || ""}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="status" className="form-label">Status</label>
                                    <select
                                        id="status"
                                        name="status"
                                        className="form-select"
                                        value={customer.status || "Active"}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="role" className="form-label">Role</label>
                                    <select
                                        id="role"
                                        name="role"
                                        className="form-select"
                                        value={customer.role || "CUSTOMER"}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="CUSTOMER">CUSTOMER</option>
                                        {/* Add other roles if needed */}
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Current Image</label>
                                    <div>
                                        {customer.images ? (
                                            <img
                                                src={`data:image/png;base64,${customer.images}`}
                                                alt={customer.name}
                                                style={{ width: "100px", height: "100px", objectFit: "cover", borderRadius: "5px" }}
                                            />
                                        ) : (
                                            <span>No Image</span>
                                        )}
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="image" className="form-label">Upload New Image (optional)</label>
                                    <input
                                        type="file"
                                        id="image"
                                        accept="image/*"
                                        className="form-control"
                                        onChange={handleImageChange}
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? "Saving..." : "Update Customer"}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary ms-3"
                                    onClick={() => navigate("/manage-customers")}
                                    disabled={loading}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
            <Footer />
            <ToastContainer />
        </div>
    );
};

export default EditCustomer;
