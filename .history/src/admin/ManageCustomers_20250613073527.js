import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8080/api/customers';
const IMAGE_BASE_URL = 'http://localhost:8080/images/'; // Adjust if your backend uses a different path

const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await axios.get(API_URL);
      setCustomers(response.data);
    } catch (err) {
      console.error('Error fetching customers:', err);
      setError('Failed to load customers.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleStatusFilterChange = (e) => {
    setFilterStatus(e.target.value);
  };

  const handleAddCustomer = () => {
    navigate('/add-customer');
  };

  const handleViewDetails = (customerId) => {
    navigate(`/customers/${customerId}`);
  };

  const handleEditCustomer = (customerId) => {
    navigate(`/edit-customer/${customerId}`);
  };

  const handleToggleStatus = async (customerId, currentStatus) => {
    const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    if (window.confirm(`Are you sure you want to change status to ${newStatus}?`)) {
      try {
        const response = await axios.patch(`${API_URL}/${customerId}/status`, { status: newStatus });
        setCustomers((prev) =>
          prev.map((cust) => (cust.id === customerId ? response.data : cust))
        );
      } catch (err) {
        console.error('Error updating status:', err);
        alert('Failed to update customer status.');
      }
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      term === '' ||
      customer.name.toLowerCase().includes(term) ||
      customer.username.toLowerCase().includes(term) ||
      customer.email.toLowerCase().includes(term) ||
      customer.phone.includes(term) ||
      (customer.address && customer.address.toLowerCase().includes(term));

    const matchesStatus = filterStatus === 'All' || customer.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: '#f5f7fa' }}>
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 overflow-auto p-3">
          <div className="container-fluid mt-4">
            <div className="card shadow-lg p-4 bg-white border-0 rounded-4">
              <h2 className="mb-4 text-primary fw-bold">
                <i className="bi bi-people-fill me-3"></i>Manage Customers
              </h2>
              <p className="mb-4 text-muted lead">
                View, search, and manage customer accounts. You can edit their profiles or toggle their access status.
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
                        placeholder="Search by name, username, email, phone, or address..."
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
                    <button className="btn btn-success" onClick={handleAddCustomer}>
                      <i className="bi bi-person-add me-2"></i>Add New Customer
                    </button>
                  </div>
                </div>
              </div>

              <div className="card shadow-lg p-4 bg-white rounded-3">
                {loading ? (
                  <p className="text-center text-muted">Loading customers...</p>
                ) : error ? (
                  <p className="text-center text-danger">{error}</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover table-striped align-middle">
                      <thead className="table-dark">
                        <tr>
                          <th>#</th>
                          <th>Image</th>
                          <th>Full Name</th>
                          <th>Username</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>Address</th>
                          <th>Status</th>
                          <th>Joined Date</th>
                          <th>Last Login</th>
                          <th className="text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCustomers.length > 0 ? (
                          filteredCustomers.map((customer, index) => (
                            <tr key={customer.id}>
                              <td>{index + 1}</td>
                              <td>
                                <img
                                  src={
                                    customer.image
                                      ? `${IMAGE_BASE_URL}${customer.image}`
                                      : '/default-user.png'
                                  }
                                  alt="Profile"
                                  width="50"
                                  height="50"
                                  className="rounded-circle"
                                  style={{ objectFit: 'cover' }}
                                />
                              </td>
                              <td>{customer.name}</td>
                              <td>{customer.username}</td>
                              <td>{customer.email}</td>
                              <td>{customer.phone}</td>
                              <td>{customer.address || 'N/A'}</td>
                              <td>
                                <span
                                  className={`badge ${
                                    customer.status === 'Active' ? 'bg-success' : 'bg-danger'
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
                                    title="View Details"
                                  >
                                    <i className="bi bi-eye"></i>
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={() => handleEditCustomer(customer.id)}
                                    title="Edit"
                                  >
                                    <i className="bi bi-pencil"></i>
                                  </button>
                                  <button
                                    className={`btn btn-sm ${
                                      customer.status === 'Active'
                                        ? 'btn-outline-danger'
                                        : 'btn-outline-success'
                                    }`}
                                    onClick={() => handleToggleStatus(customer.id, customer.status)}
                                    title={
                                      customer.status === 'Active'
                                        ? 'Deactivate'
                                        : 'Activate'
                                    }
                                  >
                                    <i
                                      className={`bi ${
                                        customer.status === 'Active'
                                          ? 'bi-person-x'
                                          : 'bi-person-check'
                                      }`}
                                    ></i>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="11" className="text-center py-4 text-muted">
                              No customers found.
                            </td>
                          </tr>
                        )}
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
    </div>
  );
};

export default ManageCustomers;
