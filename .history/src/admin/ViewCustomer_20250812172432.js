import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useParams, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/customers";

const ViewCustomer = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`);
        setCustomer(response.data);
      } catch (error) {
        toast.error("Failed to load customer data");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [id]);

  if (loading) {
    return <div className="text-center mt-4">Loading customer details...</div>;
  }

  if (!customer) {
    return <div className="alert alert-danger mt-4">Customer not found.</div>;
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-3">
          <div className="container">
            <h3 className="mb-4">Customer Details</h3>
            <div className="row g-3">
              <div className="col-md-6">
                <strong>fullName:</strong> <br />
                {customer.fullName}
              </div>
              <div className="col-md-6">
                <strong>Email:</strong> <br />
                {customer.email}
              </div>
              <div className="col-md-6">
                <strong>Phone:</strong> <br />
                {customer.phone}
              </div>
              <div className="col-md-6">
                <strong>Address:</strong> <br />
                {customer.address}
              </div>
              <div className="col-md-6">
                <strong>Username:</strong> <br />
                {customer.username}
              </div>
              <div className="col-md-6">
                <strong>Status:</strong> <br />
                <span
                  className={`badge ${
                    customer.status === "Active" ? "bg-success" : "bg-danger"
                  }`}
                >
                  {customer.status}
                </span>
              </div>
              <div className="col-md-6">
                <strong>Role:</strong> <br />
                {customer.role}
              </div>
              <div className="col-md-6">
                <strong>Image:</strong> <br />
                {customer.images ? (
                  <img
                    src={`data:image/png;base64,${customer.images}`}
                    alt={customer.name}
                    style={{
                      width: "150px",
                      height: "150px",
                      objectFit: "cover",
                      borderRadius: "5px",
                    }}
                  />
                ) : (
                  <span>No image available</span>
                )}
              </div>
            </div>
            <div className="mt-4">
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/manage-customers")}
              >
                Back to Customers
              </button>
            </div>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer />
    </div>
  );
};

export default ViewCustomer;
