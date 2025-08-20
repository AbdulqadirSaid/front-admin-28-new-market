import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const API_URL = 'http://localhost:8080/api/customers';

const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await axios.get(API_URL);
      setCustomers(res.data);
    } catch (error) {
      toast.error('Failed to load customers');
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        toast.success('Customer deleted successfully!');
        setCustomers(customers.filter((cust) => cust.id !== id));
      } catch (error) {
        toast.error('Failed to delete customer');
        console.error(error);
      }
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4">
          <div className="container bg-white p-4 rounded shadow">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="text-primary">
                <i className="bi bi-people-fill me-2"></i>Manage Customers
              </h3>
              <button
                className="btn btn-success"
                onClick={() => navigate('/add-customer')}
              >
                <i className="bi bi-plus-lg me-2"></i>Add New Customer
              </button>
            </div>

            <table className="table table-striped table-bordered align-middle">
              <thead className="table-primary">
                <tr>
                  <th>#</th>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center text-muted">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  customers.map((cust, index) => (
                    <tr key={cust.id}>
                      <td>{index + 1}</td>
                      <td>
                        {cust.image ? (
                          <img
                            src={cust.image}
                            alt={cust.name}
                            width={50}
                            height={50}
                            style={{ objectFit: 'cover', borderRadius: '50%' }}
                          />
                        ) : (
                          <span className="text-muted">No Image</span>
                        )}
                      </td>
                      <td>{cust.name}</td>
                      <td>{cust.username}</td>
                      <td>{cust.email}</td>
                      <td>{cust.phone}</td>
                      <td>{cust.address}</td>
                      <td>
                        <span
                          className={
                            cust.status === 'Active'
                              ? 'badge bg-success'
                              : 'badge bg-secondary'
                          }
                        >
                          {cust.status}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group" role="group" aria-label="Actions">
                          <Link
                            to={`/view-customer/${cust.id}`}
                            className="btn btn-sm btn-info"
                            title="View"
                          >
                            <i className="bi bi-eye"></i>
                          </Link>
                          <Link
                            to={`/edit-customer/${cust.id}`}
                            className="btn btn-sm btn-primary"
                            title="Edit"
                          >
                            <i className="bi bi-pencil-square"></i>
                          </Link>
                          <button
                            className="btn btn-sm btn-danger"
                            title="Delete"
                            onClick={() => handleDelete(cust.id)}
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
