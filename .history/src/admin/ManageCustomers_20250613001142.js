import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const API_URL = "http://localhost:8080/api/customers"; // Change if needed

  // Fetch all customers on component mount
  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to fetch customers");
      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      console.error("Error fetching customers:", error);
      alert("Error loading customers from server");
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleStatusFilterChange = (e) => {
    setFilterStatus(e.target.value);
  };

  const handleViewDetails = (customerId) => {
    alert(`Viewing details for customer: ${customerId}`);
    // You can implement navigation or modal here
  };

  const handleEditCustomer = (customerId) => {
    alert(`Editing customer: ${customerId}`);
    // You can implement navigation or modal here
  };

  // Toggle customer status and update backend
  const handleToggleStatus = async (customer) => {
    const newStatus = customer.status === "Active" ? "Inactive" : "Active";

    if (
      window.confirm(
        `Are you sure you want to ${newStatus.toLowerCase()} customer ${customer.id}?`
      )
    ) {
      try {
        // Prepare updated customer object with new status
        const updatedCustomer = { ...customer, status: newStatus };

        const response = await fetch(`${API_URL}/${customer.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedCustomer),
        });

        if (!response.ok) throw new Error("Failed to update customer status");

        // Update state locally after successful update
        setCustomers((prevCustomers) =>
          prevCustomers.map((cust) =>
            cust.id === customer.id ? { ...cust, status: newStatus } : cust
          )
        );

        alert(`Customer ${customer.id} status changed to ${newStatus}.`);
      } catch (error) {
        console.error("Error updating customer status:", error);
        alert("Failed to update customer status on server");
      }
    }
  };

  // Filter customers by search and status
  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      searchTerm === "" ||
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm);

    const matchesStatus =
      filterStatus === "All" || customer.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: "#f5f7fa" }}>
      <Header />

      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 overflow-auto p-3" style={{ backgroundColor: "#f8f9fa" }}>
          <div className="container-fluid mt-4">
            <div className="card shadow-lg p-4 bg-white border-0 rounded-4">
              <h2 className="mb-4 text-primary fw-bold">
                <i className="bi bi-people-fill me-3"></i>Manage Customers
              </h2>
              <p className="mb-4 text-muted lead">
                View, search, and manage all customer accounts registered in the
                system. You can update their profiles or change their access status.
              </p>

              <div className="card shadow-sm p-3 mb-4 bg-light rounded-3">
                <div className="row g-3 align-items-center">
                  <div className="col-md-6">
                    <div className="input-group">
                      <span className="input-group-text bg-white border-end-0">
                        <i className="bi bi-search"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control border-start-0"
                        placeholder="Search by name, username, email, or phone..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                      />
                    </div>
                  </div>
                  <div className="col-md-3">
                    <select
                      className="form-select"
                      value={filterStatus}
                      onChange={handleStatusFilterChange}
                    >
                      <option value="All">All Statuses</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="col-md-3 text-end">
                    <button className="btn btn-success">
                      <i className="bi bi-person-add me-2"></i>Add New Customer
                    </button>
                  </div>
                </div>
              </div>

              <div className="card shadow-lg p-4 bg-white rounded-3">
                <div className="table-responsive">
                  <table className="table table-hover table-striped align-middle">
                    <thead className="table-dark">
                      <tr>
                        <th scope="col">#</th>
                        <th scope="col">Full Name</th>
                        <th scope="col">Username</th>
                        <th scope="col">Email</th>
                        <th scope="col">Phone</th>
                        <th scope="col">Status</th>
                        <th scope="col">Joined Date</th>
                        <th scope="col">Last Login</th>
                        <th scope="col" className="text-center">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCustomers.length > 0 ? (
                        filteredCustomers.map((customer, index) => (
                          <tr key={customer.id}>
                            <td>{index + 1}</td>
                            <td>{customer.name}</td>
                            <td>{customer.username}</td>
                            <td>{customer.email}</td>
                            <td>{customer.phone}</td>
                            <td>
                              <span
                                className={`badge ${
                                  customer.status === "Active"
                                    ? "bg-success"
                                    : "bg-danger"
                                }`}
                              >
                                {customer.status}
                              </span>
                            </td>
                            <td>{customer.joinedDate}</td>
                            <td>{customer.lastLogin}</td>
                            <td className="text-center">
                              <div className="d-flex justify-content-center gap-2">
                                <button
                                  className="btn btn-sm btn-outline-info"
                                  onClick={() => handleViewDetails(customer.id)}
                                  title="View Customer Details"
                                >
                                  <i className="bi bi-eye"></i>
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => handleEditCustomer(customer.id)}
                                  title="Edit Customer Profile"
                                >
                                  <i className="bi bi-pencil"></i>
                                </button>
                                <button
                                  className={`btn btn-sm ${
                                    customer.status === "Active"
                                      ? "btn-outline-danger"
                                      : "btn-outline-success"
                                  }`}
                                  onClick={() => handleToggleStatus(customer)}
                                  title={
                                    customer.status === "Active"
                                      ? "Deactivate Customer"
                                      : "Activate Customer"
                                  }
                                >
                                  <i
                                    className={`bi ${
                                      customer.status === "Active"
                                        ? "bi-person-x"
                                        : "bi-person-check"
                                    }`}
                                  ></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="9" className="text-center py-4 text-muted">
                            No customers found matching your criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination can be added here if needed */}
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManageCustomers;
