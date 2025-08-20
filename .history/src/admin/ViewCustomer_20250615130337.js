// src/admin/ViewCustomer.js
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_BASE_URL = "http://localhost:8080/api/customers";

const ViewCustomer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`);
        setCustomer(response.data);
      } catch (err) {
        setError("Failed to fetch customer details");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [id]);

  if (loading) return <div className="text-center py-5">Loading...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!customer)
    return <div className="alert alert-warning">Customer not found</div>;

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-3">
          <div className="container-fluid">
            <div className="card shadow">
              <div className="card-header py-3 d-flex justify-content-between align-items-center">
                <h5 className="m-0 font-weight-bold">Customer Details</h5>
                <Link to="/manage-customers" className="btn btn-secondary">
                  Back to List
                </Link>
              </div>
              <div className="card-body">
                <div className="row mb-4">
                  <div className="col-md-2">
                    {customer.image ? (
                      <img
                        src={customer.image}
                        alt="Profile"
                        className="img-thumbnail"
                        style={{
                          width: "150px",
                          height: "150px",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <div className="text-center py-4 bg-light rounded">
                        <i
                          className="bi bi-person-circle"
                          style={{ fontSize: "5rem" }}
                        ></i>
                      </div>
                    )}
                  </div>
                  <div className="col-md-10">
                    <h4>{customer.fullName}</h4>
                    <p className="text-muted">Username: {customer.username}</p>
                    <p className="text-muted">Email: {customer.email}</p>
                    <p className="text-muted">Phone: {customer.phone}</p>
                    <p className="text-muted">Market: {customer.market}</p>
                    <p>
                      <strong>Status:</strong>{" "}
                      <span
                        className={`badge ${
                          customer.status === "Active"
                            ? "bg-success"
                            : "bg-danger"
                        }`}
                      >
                        {customer.status}
                      </span>
                    </p>
                    <p>
                      <strong>Address:</strong> {customer.address || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <Link
                    to={`/edit-customer/${customer.id}`}
                    className="btn btn-primary me-2"
                  >
                    Edit Profile
                  </Link>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => navigate("/manage-customers")}
                  >
                    Back to List
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ViewCustomer;
