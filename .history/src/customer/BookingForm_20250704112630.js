import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, ToastContainer } from 'react-toastify';
import { useLocation, useNavigate } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';

const BookingForm = () => {
  const [marketSpaces, setMarketSpaces] = useState([]);
  const [marketName, setMarketName] = useState('');
  const [selectedSpacePrice, setSelectedSpacePrice] = useState(0);
  const [formData, setFormData] = useState({
    marketSpaceId: '',
    quantity: 1,
    startDate: '',
    endDate: ''
  });
  const [totalAmount, setTotalAmount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const selectedMarketId = new URLSearchParams(location.search).get("market");
  const customerId = localStorage.getItem("customerId");

  // Get today's date in YYYY-MM-DD format
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayString = today.toISOString().split('T')[0];

  useEffect(() => {
    if (selectedMarketId) {
      const fetchMarketDetails = async () => {
        try {
          const marketResponse = await axios.get(`http://localhost:8080/api/markets/${selectedMarketId}`);
          setMarketName(`${marketResponse.data.name} - ${marketResponse.data.location}`);

          const spacesResponse = await axios.get(`http://localhost:8080/api/market-spaces/by-market/${selectedMarketId}`);
          setMarketSpaces(spacesResponse.data);
        } catch (err) {
          console.error(err);
          toast.error("Failed to fetch market details.");
        }
      };
      fetchMarketDetails();
    } else {
      toast.error("No market selected.");
      navigate("/browse-market");
    }
  }, [selectedMarketId, navigate]);

  const handleSpaceChange = (e) => {
    const spaceId = e.target.value;
    const selectedSpace = marketSpaces.find(space => space.id == spaceId);
    
    setFormData(prev => ({ ...prev, marketSpaceId: spaceId }));
    
    if (selectedSpace) {
      setSelectedSpacePrice(selectedSpace.price);
      setTotalAmount(selectedSpace.price * formData.quantity);
    } else {
      setSelectedSpacePrice(0);
      setTotalAmount(0);
    }
  };

  const handleQuantityChange = (e) => {
    const quantity = parseInt(e.target.value) || 0;
    setFormData(prev => ({ ...prev, quantity }));
    setTotalAmount(selectedSpacePrice * quantity);
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // If start date changes and is after end date, reset end date
    if (name === 'startDate' && formData.endDate && value > formData.endDate) {
      setFormData(prev => ({ ...prev, endDate: '' }));
    }
  };

  const validateDates = () => {
    const { startDate, endDate } = formData;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!startDate) {
      toast.error("Please select a start date.");
      return false;
    }

    if (new Date(startDate) < today) {
      toast.error("Start date cannot be in the past.");
      return false;
    }

    if (!endDate) {
      toast.error("Please select an end date.");
      return false;
    }

    if (new Date(endDate) < new Date(startDate)) {
      toast.error("End date cannot be before start date.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { marketSpaceId, quantity, startDate, endDate } = formData;

    if (!marketSpaceId) {
      toast.error("Please select a market space.");
      return;
    }

    if (!quantity || quantity < 1) {
      toast.error("Please enter a valid quantity.");
      return;
    }

    if (!validateDates()) {
      return;
    }

    if (!customerId) {
      toast.error("Customer not logged in.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        customer: { id: parseInt(customerId) },
        marketSpace: { id: parseInt(marketSpaceId) },
        quantity: parseInt(quantity),
        startDate,
        endDate,
        totalPrice: totalAmount
      };

      await axios.post("http://localhost:8080/api/bookings", payload);
      toast.success("Booking submitted successfully!");

      setFormData({ marketSpaceId: '', quantity: 1, startDate: '', endDate: '' });
      setTotalAmount(0);

      setTimeout(() => {
        navigate("/browse-market");
      }, 1500);
    } catch (error) {
      console.error("Booking error:", error);
      toast.error(error.response?.data?.message || "Failed to submit booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Function to format date to DD/MM/YYYY
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: '#f8f9fa' }}>
          <h2>Book Space for: <span className="text-primary">{marketName}</span></h2>
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-12">
                <label className="form-label">Select Market Space</label>
                <select
                  name="marketSpaceId"
                  className="form-control"
                  value={formData.marketSpaceId}
                  onChange={handleSpaceChange}
                  required
                >
                  <option value="">-- Select Space --</option>
                  {marketSpaces.map((space) => (
                    <option key={space.id} value={space.id}>
                      {space.name} - {space.number} - TZS {space.price.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  className="form-control"
                  value={formData.startDate}
                  onChange={handleDateChange}
                  min={todayString} // Ensure this is set correctly
                  required
                />
                <small className="text-muted">Cannot select past dates</small>
              </div>

              <div className="col-md-6">
                <label className="form-label">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  className="form-control"
                  value={formData.endDate}
                  onChange={handleDateChange}
                  min={formData.startDate || todayString} // Ensure this is set correctly
                  required
                />
                <small className="text-muted">Must be after start date</small>
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  className="form-control"
                  min="1"
                  value={formData.quantity}
                  onChange={handleQuantityChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Price per Unit</label>
                <input
                  type="text"
                  className="form-control"
                  value={`TZS ${selectedSpacePrice.toLocaleString()}`}
                  readOnly
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-12">
                <div className="alert alert-info">
                  <h5 className="mb-0">Total Amount: TZS {totalAmount.toLocaleString()}</h5>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-between">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (window.confirm("Are you sure you want to cancel this booking?")) {
                    navigate("/browse-market");
                  }
                }}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Processing...
                  </>
                ) : 'Submit Booking'}
              </button>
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
