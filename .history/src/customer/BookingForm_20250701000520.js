import React, { useState } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const BrowseMarket = () => {
  const [formData, setFormData] = useState({
    marketName: '',
    marketSpaceType: '',
    quantity: '',
    startDate: '',
    endDate: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:8080/api/bookings", formData);
      console.log("Booking created:", response.data);
      toast.success("Booking submitted successfully!");

      setFormData({
        marketName: '',
        marketSpaceType: '',
        quantity: '',
        startDate: '',
        endDate: '',
      });
    } catch (error) {
      console.error("Error submitting booking:", error);
      toast.error("Failed to submit booking");
    }
  };

  const handleCancel = () => {
    setFormData({
      marketName: '',
      marketSpaceType: '',
      quantity: '',
      startDate: '',
      endDate: '',
    });
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: '#f8f9fa' }}>
          <h2>Booking Dashboard</h2>
          <form onSubmit={handleSubmit} className="mb-4">
            <h4>Please fill all required</h4>
            {/* [ your form layout stays unchanged ] */}
          </form>
        </main>
      </div>
      <Footer />
      <ToastContainer />
    </div>
  );
};

export default BrowseMarket;
