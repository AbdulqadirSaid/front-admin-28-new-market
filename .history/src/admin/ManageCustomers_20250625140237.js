import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/customers";

const ManageCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const response = await axios.get(API_BASE_URL);
            console.log("Fetched Customers:", response.data);
            setCustomers(response.data);
        } catch (error) {
            console.error("Error fetching customers:", error);
            toast.error("Failed to fetch customers");
        } finally {
            setLoading(false);
        }
    };

    const deleteCustomer = async (id) => {
        try {
            await axios.delete(`${API_BASE_URL}/${id}`);
            toast.success("Customer deleted successfully");
            fetchCustomers(); // Refresh the customer list
        } catch (error) {
            console.error("Error deleting customer:", error);
            toast.error("Failed to delete customer");
        }
    };

    return (
        <div>
            <Header />
            <Sidebar userRole="Admin" />
            <div className="container mt-4">
                <h2 className="text-center">Manage Customers</h2>
                <Link to="/add-customer" className="btn btn-primary mb-3">Add New Customer</Link>
                {loading ? (
                    <p>Loading...</p>
                ) : customers.length === 0 ? (
                    <p>No customers found.</p>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-bordered table-striped text-center">
                            <thead className="thead-dark">
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Address</th>
                                    <th>Status</th>
                                    <th>Image</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.map(customer => (
                                    <tr key={customer.id}>
                                        <td>{customer.name}</td>
                                        <td>{customer.email}</td>
                                        <td>{customer.phone}</td>
                                        <td>{customer.address}</td>
                                        <td>{customer.status}</td>
                                        <td>
                                            {customer.image ? (
                                                <img
                                                    src={customer.image}
                                                    alt={customer.name}
                                                    style={{ width: "50px", height: "50px", objectFit: "cover" }}
                                                />
                                            ) : (
                                                <p>No Image</p>
                                            )}
                                        </td>
                                        <td>
                                            <Link to={`/edit-customer/${customer.id}`} className="btn btn-warning">Edit</Link>
                                            <button onClick={() => deleteCustomer(customer.id)} className="btn btn-danger">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <ToastContainer />
            </div>
            <Footer />
        </div>
    );
};

export default ManageCustomers;
