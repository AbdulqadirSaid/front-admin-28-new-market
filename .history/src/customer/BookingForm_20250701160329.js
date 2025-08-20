import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, ToastContainer } from 'react-toastify';
import { useLocation, useNavigate } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import Spinner from 'react-bootstrap/Spinner'; // 🆕 For loading state

const BookingForm = () => {
  const [marketSpaces, setMarketSpaces] = useState([]);
  const [marketName, setMarketName] = useState('');
  const [loading, setLoading] = useState(false); // 🆕 Loading state
  const [totalCost, setTotalCost] = useState(0); // 🆕 Price calculation
  const [selectedSpacePrice, setSelectedSpacePrice] = useState(0); // 🆕 Track price

  const [formData, setFormData] = useState({
    marketSpaceId: '',
    quantity: '',
    startDate: '',
    endDate: ''
  });

  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const selectedMarketId = params.get("market");

  // 🆕 Secure customerId validation
  const customerId = (() => {
    const id = localStorage.getItem("customerId");
    return id && !isNaN(id) ? parseInt(id) : null;
  })();

  // 🆕 Calculate total cost when inputs change
  useEffect(() => {
    if (formData.marketSpaceId && formData.startDate && formData.endDate && formData.quantity) {
      const days = Math.ceil(
        (new Date(formData.endDate) - new Date(formData.startDate)) / (1000 * 60 * 60 * 24)
      ) + 1; // +1 to include both start and end dates
      setTotalCost(selectedSpacePrice * formData.quantity * days);
    }
  }, [formData, selectedSpacePrice]);

  useEffect(() => {
    if (selectedMarketId) {
      setLoading(true);
      Promise.all([
        axios.get(`http://localhost:8080/api/markets/${selectedMarketId}`),
        axios.get(`http://localhost:8080/api/market-spaces/by-market/${selectedMarketId}`)
      ])
        .then(([marketRes, spacesRes]) => {
          setMarketName(`${marketRes.data.name} - ${marketRes.data.location}`);
          setMarketSpaces(spacesRes.data);
        })
        .catch(err => {
          console.error("API Error:", err.response?.data || err.message); // 🆕 Detailed error
          toast.error("Failed to load data. Please try again.");
        })
        .finally(() => setLoading(false));
    }
  }, [selectedMarketId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // 🆕 Update selected space price when marketSpaceId changes
    if (name === "marketSpaceId") {
      const space = marketSpaces.find(s => s.id === parseInt(value));
      setSelectedSpacePrice(space?.price || 0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { marketSpaceId, quantity, startDate, endDate } = formData;

    // 🆕 Validate startDate is not in the past
    if (new Date(startDate) < new Date().setHours(0, 0, 0, 0)) {
      toast.error("Start date cannot be in the past.");
      return;
    }

    if (!marketSpaceId || !quantity || !startDate || !endDate) {
      toast.error("Please fill all required fields.");
      return;
    }

    if (!customerId) {
      toast.error("Please log in to book a space.");
      navigate("/login"); // 🆕 Redirect to login
      return;
    }

    try {
      const payload = {
        customer: { id: customerId },
        marketSpace: { id: parseInt(marketSpaceId) },
        quantity: parseInt(quantity),
        startDate,
        endDate
      };

      await axios.post("http://localhost:8080/api/bookings", payload);
      toast.success("Booking submitted successfully!");

      setTimeout(() => navigate("/browse-market"), 1500);
    } catch (error) {
      console.error("Booking Error:", error.response?.data || error.message);
      toast.error(`Booking failed: ${error.response?.data?.message || "Server error"}`);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: '#f8f9fa' }}>
          <h2>Book Space for: <span className="text-primary">{marketName}</span></h2>
          
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" role="status" />
              <p>Loading market spaces...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="row mb-3">
                <div className="col-md-12">
                  <label className="form-label">Select Market Space</label>
                  <select
                    name="marketSpaceId"
                    className="form-control"
                    value={formData.marketSpaceId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">-- Select Space --</option>
                    {marketSpaces.map((space) => (
                      <option key={space.id} value={space.id}>
                        {space.name} - {space.number} - TZS {space.price}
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
                    min={new Date().toISOString().split('T')[0]} // 🆕 Disable past dates
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    className="form-control"
                    min={formData.startDate || new Date().toISOString().split('T')[0]} // 🆕 Dynamic min date
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                  />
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
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Total Cost</label>
                  <div className="p-2 bg-light rounded">
                    <strong>TZS {totalCost.toLocaleString()}</strong> {/* 🆕 Display total */}
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-between">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    if (window.confirm("Cancel booking?")) navigate("/browse-market");
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Booking
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={5000} />
    </div>
  );
};

export default BookingForm;