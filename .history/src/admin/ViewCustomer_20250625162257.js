import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom"; 
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_BASE_URL = "http://localhost:8080/api/customers";

const ViewCustomer = () => {
    const { id } = useParams(); // Get the customer ID from the URL
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchCustomer = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/${id}`);
            setCustomer(response.data);
        } catch (error) {
            console.error("Error fetching customer:", error);
            toast.error("Failed to fetch customer data");
        } finally {
            setLoading(false);
        }
    }, [id]); // Include id as a dependency

    useEffect(() => {
        fetchCustomer();
    }, [fetchCustomer]); // Include fetchCustomer in the dependency array

    if (loading) {
        return <div className="text-center">Loading...</div>;
    }

    if (!customer) {
        return <div className="alert alert-danger">Customer not found.</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar userRole="Admin" />
                <main className="flex-grow-1 p-3">
                    <div className="container">
                        <h2>View Customer</h2>
                        <div className="card">
                            <div className="card-body">
                                <h5>Name: {customer.name}</h5>
                                <p>Email: {customer.email}</p>
                                <p>Phone: {customer.phone}</p>
                                <p>Address: {customer.address}</p>
                                <p>Status: <span className={`badge ${customer.status === "Active" ? "bg-success" : "bg-danger"}`}>{customer.status}</span></p>
                                {customer.image && (
                                    <div>
                                        <h5>Image:</h5>
                                        <img
                                            src={customer.image}
                                            alt={customer.name}
                                            style={{ width: "100px", height: "100px", objectFit: "cover" }}
                                        />
                                    </div>
                                )}
                                <Link to="/manage-customers" className="btn btn-secondary mt-3">Back to Customers</Link>
                            </div>
                        </div>
                        <ToastContainer />
                    </div>
                </main>
            </div>
            <Footer />
        </div>
    );
};

export default ViewCustomer;
