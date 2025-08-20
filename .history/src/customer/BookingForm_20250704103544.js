import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const BookingForm = () => {
  const [availableMarketSpaces, setAvailableMarketSpaces] = useState([]);

  const [formData, setFormData] = useState({
    marketSpaceId: '',
    quantity: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    const fetchMarketSpaces = async () => {
      try {
        const response = await axios.get("http://localhost:8080/api/market-spaces");
        setAvailableMarketSpaces(response.data);
      } catch (error) {
        console.error("Error fetching market spaces:", error);
        toast.error("Failed to load available market spaces.");
      }
    };

    fetchMarketSpaces();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.marketSpaceId || !formData.quantity || !formData.startDate || !formData.endDate) {
      toast.error("Please fill all required fields.");
      return;
    }

    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      toast.error("Start Date cannot be after End Date.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:8080/api/bookings", {
        marketSpaceId: formData.marketSpaceId,
        quantity: formData.quantity,
        startDate: formData.startDate,
        endDate: formData.endDate,
        // Include customerId if needed in backend
      });

      console.log("Booking created:", response.data);
      toast.success("Booking submitted successfully!");

      setFormData({
        marketSpaceId: '',
        quantity: '',
        startDate: '',
        endDate: '',
      });
    } catch (error) {
      console.error("Error submitting booking:", error);
      toast.error(
        error.response?.data?.message || "Failed to submit booking. Please try again."
      );
    }
  };

  const handleCancel = () => {
    setFormData({
      marketSpaceId: '',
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
          <h2 className="mb-4">Booking Dashboard</h2>
          <form onSubmit={handleSubmit} className="mb-4">
            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="marketSpaceId" className="form-label">Select Market Space</label>
                <select
                  id="marketSpaceId"
                  name="marketSpaceId"
                  className="form-control"
                  value={formData.marketSpaceId}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select a Market Space --</option>
                  {availableMarketSpaces.map((space) => (
                    <option key={space.id} value={space.id}>
                      {`${space.name} - ${space.type} - ${space.market?.location || 'Unknown'}`}
                    </option>
                  ))}
                </select>
              </div>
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
                  min="1"
                />
              </div>
            </div>

            <div className="row mb-3">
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
              <button type="submit" className="btn btn-primary">Submit Booking</button>
            </div>
          </form>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={5000} />
    </div>
  );
};

export default BookingForm;
