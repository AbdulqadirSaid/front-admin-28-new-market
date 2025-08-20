import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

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
        if (imageFile) formData.append("image", imageFile);

        try {
            await axios.post("http://localhost:8080/api/customers/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            toast.success("Customer added successfully");
            navigate("/manage-customers");
        } catch (error) {
            console.error("Error uploading customer:", error);
            toast.error("Failed to add customer");
        }
    };

    return (
        <div className="container mt-5">
            <h2>Add Customer</h2>
            <form onSubmit={handleSubmit} encType="multipart/form-data">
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
                <button type="submit" className="btn btn-primary">Submit</button>
            </form>
        </div>
    );
};

export default AddCustomer;
