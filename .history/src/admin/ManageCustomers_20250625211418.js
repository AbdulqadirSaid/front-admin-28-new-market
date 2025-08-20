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
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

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
            setError("Failed to fetch customers");
            toast.error("Failed to fetch customers");
        } finally {
            setLoading(false);
        }
    };

    const deleteCustomer = async (id) => {
        if (window.confirm("Are you sure you want to delete this customer?")) {
            try {
                await axios.delete(`${API_BASE_URL}/${id}`);
                toast.success("Customer deleted successfully");
                fetchCustomers(); // Refresh the customer list
            } catch (error) {
                console.error("Error deleting customer:", error);
                toast.error("Failed to delete customer");
            }
        }
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const filteredCustomers = customers.filter(customer => {
        return (
            customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.phone.includes(searchTerm) ||
            customer.address.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar userRole="Admin" />
                <main className="flex-grow-1 p-3">
                    <div className="container-fluid">
                        <div className="card shadow mb-4">
                            <div className="card-header py-3 d-flex justify-content-between align-items-center">
                                <h5 className="m-0 font-weight-bold">Manage Customers</h5>
                                <Link to="/add-customer" className="btn btn-primary">
                                    Add New Customer
                                </Link>
                            </div>
                            <div className="card-body">
                                <div className="row mb-3">
                                    <div className="col-md-6">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Search..."
                                            value={searchTerm}
                                            onChange={handleSearchChange}
                                        />
                                    </div>
                                </div>
                                {loading ? (
                                    <div className="text-center">Loading...</div>
                                ) : error ? (
                                    <div className="alert alert-danger">{error}</div>
                                ) : filteredCustomers.length === 0 ? (
                                    <div className="alert alert-info">No customers found.</div>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-bordered">
                                            <thead>
                                                <tr>
                                                    <th>Image</th>
                                                    <th>Name</th>
                                                    <th>Email</th>
                                                    <th>Phone</th>
                                                    <th>Address</th>
                                                    <th>Status</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredCustomers.map(customer => (
                                                    <tr key={customer.id}>
                                                        <td>
                                                            {customer.images ? (
                                                                <img
                                                                    src={customer.images}
                                                                    alt={customer.name}
                                                                    style={{
                                                                        width: "50px",
                                                                        height: "50px",
                                                                        objectFit: "cover",
                                                                        borderRadius: "5px"
                                                                    }}
                                                                />
                                                            ) : (
                                                                <span>No Image</span>
                                                            )}
                                                        </td>
                                                        <td>{customer.name}</td>
                                                        <td>{customer.email}</td>
                                                        <td>{customer.phone}</td>
                                                        <td>{customer.address}</td>
                                                        <td>
                                                            <span className={`badge ${customer.status === "Active" ? "bg-success" : "bg-danger"}`}>
                                                                {customer.status}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <Link to={`/view-customer/${customer.id}`} className="btn btn-info btn-sm me-1">View</Link>
                                                            <Link to={`/edit-customer/${customer.id}`} className="btn btn-warning btn-sm me-1">Edit</Link>
                                                            <button onClick={() => deleteCustomer(customer.id)} className="btn btn-danger btn-sm">Delete</button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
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

export default ManageCustomers;
