// ViewCustomer.jsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const ViewCustomer = () => {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:8080/api/customers/${id}`)
      .then((res) => setCustomer(res.data))
      .catch((err) => console.error(err));
  }, [id]);

  if (!customer) return <p>Loading...</p>;

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4">
          <div className="container bg-white p-4 rounded shadow">
            <h3 className="text-primary mb-3">View Customer Details</h3>
            <p><strong>Name:</strong> {customer.name}</p>
            <p><strong>Email:</strong> {customer.email}</p>
            <p><strong>Username:</strong> {customer.username}</p>
            <p><strong>Phone:</strong> {customer.phone}</p>
            <p><strong>Address:</strong> {customer.address}</p>
            <p><strong>Status:</strong> {customer.status}</p>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ViewCustomer;


// EditCustomer.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const EditCustomer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    username: '',
    password: '',
    status: '',
    role: ''
  });

  useEffect(() => {
    axios.get(`http://localhost:8080/api/customers/${id}`)
      .then((res) => setCustomer(res.data))
      .catch((err) => console.error(err));
  }, [id]);

  const handleChange = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.put(`http://localhost:8080/api/customers/${id}`, customer)
      .then(() => {
        alert('Customer updated successfully!');
        navigate('/manage-customers');
      })
      .catch((err) => console.error(err));
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4">
          <div className="container bg-white p-4 rounded shadow">
            <h3 className="text-primary mb-3">Edit Customer</h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label>Name</label>
                <input type="text" name="name" className="form-control" value={customer.name} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label>Email</label>
                <input type="email" name="email" className="form-control" value={customer.email} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label>Phone</label>
                <input type="text" name="phone" className="form-control" value={customer.phone} onChange={handleChange} />
              </div>
              <div className="mb-3">
                <label>Address</label>
                <input type="text" name="address" className="form-control" value={customer.address} onChange={handleChange} />
              </div>
              <div className="mb-3">
                <label>Username</label>
                <input type="text" name="username" className="form-control" value={customer.username} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label>Password</label>
                <input type="password" name="password" className="form-control" value={customer.password} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label>Status</label>
                <input type="text" name="status" className="form-control" value={customer.status} onChange={handleChange} />
              </div>
              <div className="mb-3">
                <label>Role</label>
                <input type="text" name="role" className="form-control" value={customer.role} onChange={handleChange} />
              </div>
              <button type="submit" className="btn btn-primary">Update</button>
            </form>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default EditCustomer;
