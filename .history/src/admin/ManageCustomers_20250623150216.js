import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/customers";

const ManageCustomers = () => {
    const [customers, setCustomers] = useState([]);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const response = await axios.get(API_BASE_URL);
            console.log(response.data); // Log the response data
            setCustomers(response.data);
        } catch (error) {
            console.error("Error fetching customers:", error);
            toast.error("Failed to fetch customers.");
        }
    };

    const deleteCustomer = async (id) => {
        try {
            await axios.delete(`${API_BASE_URL}/${id}`);
            toast.success("Customer deleted successfully.");
            fetchCustomers(); // Refresh the customer list
        } catch (error) {
            console.error("Error deleting customer:", error);
            toast.error("Failed to delete customer.");
        }
    };

    return (
        <div>
            <Header />
            <Sidebar userRole="Admin" />
            <div className="container">
                <h2>Manage Customers</h2>
                <Link to="/add-customer" className="btn btn-primary mb-3">Add New Customer</Link>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {customers.length > 0 ? (
                            customers.map((customer) => (
                                <tr key={customer.id}>
                                    <td>
                                        {customer.images ? (
                                            <img src={customer.images} alt={customer.name} style={{ width: "50px", height: "50px" }} />
                                        ) : (
                                            <span>No Image</span>
                                        )}
                                    </td>
                                    <td>{customer.name}</td>
                                    <td>{customer.email}</td>
                                    <td>{customer.phone}</td>
                                    <td>{customer.status}</td>
                                    <td>
                                        <Link to={`/customers/${customer.id}`} className="btn btn-info btn-sm">View</Link>
                                        <Link to={`/edit-customer/${customer.id}`} className="btn btn-warning btn-sm">Edit</Link>
                                        <button onClick={() => deleteCustomer(customer.id)} className="btn btn-danger btn-sm">Delete</button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="text-center">No customers found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
                <ToastContainer />
            </div>
            <Footer />
        </div>
    );
};

export default ManageCustomers;
