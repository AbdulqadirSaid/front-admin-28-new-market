// src/admin/ManageCustomers.js
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/customers";

const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await axios.get(API_BASE_URL);
      setCustomers(res.data);
    } catch (error) {
      toast.error("Failed to load customers");
      console.error(error);
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      try {
        await axios.delete(`${API_BASE_URL}/${id}`);
        toast.success("Customer deleted successfully");
        fetchCustomers(); // Refresh the customer list
      } catch (error) {
        toast.error("Failed to delete customer");
        console.error(error);
      }
    }
  };

  // Filter customers based on the search term
  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4">
          <div className="container bg-white p-4 rounded shadow">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="text-primary">
                <i className="bi bi-person-fill me-2"></i>Manage Customers
              </h3>
              <button
                className="btn btn-success"
                onClick={() => navigate('/add-customer')}
              >
                <i className="bi bi-plus-lg me-2"></i>Add New Customer
              </button>
            </div>

            {/* Search Bar */}
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <table className="table table-striped table-bordered align-middle">
              <thead className="table-primary">
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Market</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer, index) => (
                    <tr key={customer.id}>
                      <td>{index + 1}</td>
                      <td>{customer.name}</td> {/* Updated to display name */}
                      <td>{customer.email}</td>
                      <td>{customer.phone}</td>
                      <td>{customer.market}</td>
                      <td>
                        <span
                          className={
                            customer.status === "Active"
                              ? "badge bg-success"
                              : "badge bg-secondary"
                          }
                        >
                          {customer.status}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group" role="group" aria-label="Actions">
                          <Link
                            to={`/view-customer/${customer.id}`}
                            className="btn btn-sm btn-info"
                            title="View"
                          >
                            <i className="bi bi-eye"></i>
                          </Link>
                          <Link
                            to={`/edit-customer/${customer.id}`}
                            className="btn btn-sm btn-primary"
                            title="Edit"
                          >
                            <i className="bi bi-pencil-square"></i>
                          </Link>
                          <button
                            className="btn btn-sm btn-danger"
                            title="Delete"
                            onClick={() => handleDeleteCustomer(customer.id)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
};

export default ManageCustomers;
