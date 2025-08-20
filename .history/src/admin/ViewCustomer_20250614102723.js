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



