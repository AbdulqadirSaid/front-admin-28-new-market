import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/customers";

const AddCustomer = () => {
    const [customer, setCustomer] = useState({
        name: "",
        username: "",
        email: "",
        phone: "",
        address: "",
        password: ""
    });

    const [imageFile, setImageFile] = useState(null);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCustomer({ ...customer, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        setImageFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("customer", new Blob([JSON.stringify(customer)], { type: "application/json" }));
        if (imageFile) {
            formData.append("image", imageFile);
        }

        try {
            await axios.post(`${API_BASE_URL}/upload`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            toast.success("Customer added successfully!");
            navigate("/manage-customers");
        } catch (error) {
            console.error("Error creating customer:", error);
            toast.error("Failed to add customer");
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar userRole="Admin" />
                <main className="flex-grow-1 p-3">
                    <div className="container">
                        <div className="card shadow">
                            <div className="card-header">
                                <h4 className="m-0">Add Customer</h4>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSubmit} encType="multipart/form-data">
                                    <div className="row">
                                        {/* Column 1 */}
                                        <div className="col-md-6">
                                            <div className="mb-3">
                                                <label>Name</label>
                                                <input type="text" name="name" className="form-control" onChange={handleChange} required />
                                            </div>
                                            <div className="mb-3">
                                                <label>Username</label>
                                                <input type="text" name="username" className="form-control" onChange={handleChange} required />
                                            </div>
                                            <div className="mb-3">
                                                <label>Email</label>
                                                <input type="email" name="email" className="form-control" onChange={handleChange} required />
                                            </div>
                                        </div>

                                        {/* Column 2 */}
                                        <div className="col-md-6">
                                            <div className="mb-3">
                                                <label>Phone</label>
                                                <input type="text" name="phone" className="form-control" onChange={handleChange} />
                                            </div>
                                            <div className="mb-3">
                                                <label>Address</label>
                                                <input type="text" name="address" className="form-control" onChange={handleChange} />
                                            </div>
                                            <div className="mb-3">
                                                <label>Password</label>
                                                <input type="password" name="password" className="form-control" onChange={handleChange} required />
                                            </div>
                                            <div className="mb-3">
                                                <label>Upload Image</label>
                                                <input type="file" className="form-control" accept="image/*" onChange={handleImageChange} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-end">
                                        <button type="submit" className="btn btn-primary">Add Customer</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
            <Footer />
            <ToastContainer />
        </div>
    );
};

export default AddCustomer;
