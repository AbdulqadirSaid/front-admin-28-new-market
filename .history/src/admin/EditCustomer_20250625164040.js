import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/customers";

const EditCustomer = () => {
    const { id } = useParams(); // Get the customer ID from the URL
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [status, setStatus] = useState("Active"); // Default status
    const [images, setImages] = useState([]); // State for new images
    const [currentImages, setCurrentImages] = useState([]); // State for current images

    const navigate = useNavigate(); // Use useNavigate

    useEffect(() => {
        fetchCustomer();
    }, []);

    const fetchCustomer = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/${id}`);
            const customer = response.data;
            setName(customer.name);
            setEmail(customer.email);
            setPhone(customer.phone);
            setAddress(customer.address);
            setStatus(customer.status);
            setCurrentImages(customer.images || []); // Set current images
        } catch (error) {
            console.error("Error fetching customer:", error);
            toast.error("Failed to fetch customer data");
        }
    };

    const handleImageChange = (event) => {
        const files = Array.from(event.target.files);
        const imagePreviews = files.map(file => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            return new Promise((resolve) => {
                reader.onloadend = () => {
                    resolve(reader.result);
                };
            });
        });

        Promise.all(imagePreviews).then(previews => {
            setImages(previews); // Set the base64 strings for all new images
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const customerData = {
            name,
            email,
            phone,
            address,
            status,
            images: [...currentImages, ...images], // Combine current and new images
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
                                        <label>Images</label>
                                        <input
                                            type="file"
                                            className="form-control"
                                            multiple
                                            onChange={handleImageChange}
                                        />
                                    </div>
                                    {currentImages.length > 0 && (
                                        <div>
                                            <h5>Current Images:</h5>
                                            <div className="d-flex flex-wrap">
                                                {currentImages.map((image, index) => (
                                                    <img
                                                        key={index}
                                                        src={image}
                                                        alt={`${name} current image ${index + 1}`} // Updated alt text
                                                        style={{ width: "100px", height: "100px", objectFit: "cover", margin: "5px" }}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {images.length > 0 && (
                                        <div>
                                            <h5>New Image Previews:</h5>
                                            <div className="d-flex flex-wrap">
                                                {images.map((image, index) => (
                                                    <img
                                                        key={index}
                                                        src={image}
                                                        alt={`${name} new preview ${index + 1}`} // Updated alt text
                                                        style={{ width: "100px", height: "100px", objectFit: "cover", margin: "5px" }}
                                                    />
                                                ))}
                                            </div>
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
