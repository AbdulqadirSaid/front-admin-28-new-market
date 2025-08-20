import React, { useState } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const BookingForm = () => {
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

            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="marketName" className="form-label">Market Name</label>
                <input
                  type="text"
                  id="marketName"
                  name="marketName"
                  className="form-control"
                  value={formData.marketName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="marketSpaceType" className="form-label">Available Market Spaces' Types</label>
                <input
                  type="text"
                  id="marketSpaceType"
                  name="marketSpaceType"
                  className="form-control"
                  value={formData.marketSpaceType}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="quantity" className="form-label">Quantity</label>
                <input
                  type="number"
                  id="quantity"
                  name="quantity"
                  className="form-control"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="startDate" className="form-label">Start Date</label>
                <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  className="form-control"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="endDate" className="form-label">End Date</label>
                <input
                  type="date"
                  id="endDate"
                  name="endDate"
                  className="form-control"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="d-flex justify-content-between">
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>Cancel</button>
              <button type="submit" className="btn btn-primary">Submit</button>
            </div>
          </form>
        </main>
      </div>
      <Footer />
      <ToastContainer />
    </div>
  );
};

export default BookingForm;
