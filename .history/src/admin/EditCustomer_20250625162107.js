import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom"; 
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_BASE_URL = "http://localhost:8080/api/customers";

const EditCustomer = () => {
    const { id } = useParams(); // Get the customer ID from the URL
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [status, setStatus] = useState("Active"); // Default status
    const [image, setImage] = useState(null); // State for image
    const [currentImage, setCurrentImage] = useState(""); // State for current image

    const navigate = useNavigate(); // Use useNavigate

    const fetchCustomer = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/${id}`);
            const customer = response.data;
            setName(customer.name);
            setEmail(customer.email);
            setPhone(customer.phone);
            setAddress(customer.address);
            setStatus(customer.status);
            setCurrentImage(customer.image); // Set the current image
        } catch (error) {
            console.error("Error fetching customer:", error);
            toast.error("Failed to fetch customer data");
        }
    }, [id]); // Include id as a dependency

    useEffect(() => {
        fetchCustomer();
    }, [fetchCustomer]); // Include fetchCustomer in the dependency array

    const handleImageChange = (event) => {
        const file = event.target.files[0];
        const reader = new FileReader();
        reader.onloadend = () => {
            setImage(reader.result); // Set the base64 string
        };
        if (file) {
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const customerData = {
            name,
            email,
            phone,
            address,
            status,
            image: image || currentImage, // Use the new image or keep the current one
        };

        try {
            await axios.put(`${API_BASE_URL}/${id}`, customerData);
            toast.success("Customer updated successfully");
            navigate("/manage-customers"); // Redirect to manage customers
        } catch (error) {
            console.error("Error updating customer:", error);
            toast.error("Failed to update customer");
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar userRole="Admin" />
                <main className="flex-grow-1 p-3">
                    <div className="container">
                        <h2>Edit Customer</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="row">
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Name</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Email</label>
                                        <input
                                            type="email"
                                            className="form-control"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Phone</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Address</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Status</label>
                                        <select
                                            className="form-control"
                                            value={status}
                                            onChange={(e) => setStatus(e.target.value)}
                                        >
                                            <option value="Active">Active</option>
                                            <option value="Inactive">Inactive</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Image</label>
                                        <input
                                            type="file"
                                            className="form-control"
                                            onChange={handleImageChange}
                                        />
                                    </div>
                                    {image && (
                                        <div>
                                            <h5>Preview:</h5>
                                            <img
                                                src={image}
                                                alt="Preview"
                                                style={{ width: "100px", height: "100px", objectFit: "cover" }}
                                            />
                                        </div>
                                    )}
                                    {currentImage && !image && ( // Show current image if no new image is uploaded
                                        <div>
                                            <h5>Current Image:</h5>
                                            <img
                                                src={currentImage}
                                                alt="Current"
                                                style={{ width: "100px", height: "100px", objectFit: "cover" }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="mt-3">
                                <button type="submit" className="btn btn-primary">
                                    Update Customer
                                </button>
                                <button 
                                    type="button" 
                                    className="btn btn-secondary ml-2" 
                                    onClick={() => navigate("/manage-customers")} // Navigate back to manage customers
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                        <ToastContainer />
                    </div>
                </main>
            </div>
            <Footer />
        </div>
    );
};

export default EditCustomer;
