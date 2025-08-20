import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; 
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_BASE_URL = "http://localhost:8080/api/customers";

const AddCustomer = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [status, setStatus] = useState("Active"); // Default status
    const [image, setImage] = useState(null); // State for image

    const navigate = useNavigate(); // Use useNavigate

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
            image, // Include the image data
        };

        try {
            await axios.post(API_BASE_URL, customerData);
            toast.success("Customer created successfully");
            navigate("/manage-customers"); // Redirect to manage customers
        } catch (error) {
            console.error("Error saving customer:", error);
            toast.error("Failed to save customer");
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar userRole="Admin" />
                <main className="flex-grow-1 p-3">
                    <div className="container">
                        <h2>Add New Customer</h2>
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
                                </div>
                            </div>
                            <div className="mt-3">
                                <button type="submit" className="btn btn-primary">
                                    Add Customer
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

export default AddCustomer;
