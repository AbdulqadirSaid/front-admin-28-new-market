import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, ToastContainer } from 'react-toastify';
import { useLocation, useNavigate } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import Spinner from 'react-bootstrap/Spinner';

const BookingForm = () => {
  const [marketSpaces, setMarketSpaces] = useState([]);
  const [marketName, setMarketName] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [totalCost, setTotalCost] = useState(0);
  const [selectedSpacePrice, setSelectedSpacePrice] = useState(0);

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

  const customerId = (() => {
    const id = localStorage.getItem("customerId");
    return id && !isNaN(id) ? parseInt(id) : null;
  })();

  useEffect(() => {
    if (formData.marketSpaceId && formData.startDate && formData.endDate && formData.quantity) {
      const days = Math.ceil(
        (new Date(formData.endDate) - new Date(formData.startDate)) / (1000 * 60 * 60 * 24)
      ) + 1;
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
          console.error("API Error:", err.response?.data || err.message);
          toast.error("Failed to load data. Please try again.");
        })
        .finally(() => setLoading(false));
    }
  }, [selectedMarketId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === "marketSpaceId") {
      const space = marketSpaces.find(s => s.id === parseInt(value));
      setSelectedSpacePrice(space?.price || 0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { marketSpaceId, quantity, startDate, endDate } = formData;

    // Validation
    if (new Date(startDate) < new Date().setHours(0, 0, 0, 0)) {
      toast.error("Start date cannot be in the past.");
      return;
    }

    if (!marketSpaceId || !quantity || !startDate || !endDate) {
      toast.error("Please fill all required fields.");
      return;
    }

    if (parseInt(quantity) < 1) {
      toast.error("Quantity must be at least 1.");
      return;
    }

    if (!customerId) {
      toast.error("Please log in to book a space.");
      navigate("/login");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const payload = {
        customer: { id: customerId },
        marketSpace: { id: parseInt(marketSpaceId) },
        quantity: parseInt(quantity),
        startDate,
        endDate
      };

      const config = {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        }
      };

      const apiUrl = "http://localhost:8080/api/bookings".trim();
      await axios.post(apiUrl, payload, config);
      
      toast.success("Booking submitted successfully!");
      setTimeout(() => navigate("/browse-market"), 1500);
    } catch (error) {
      console.error("Full error:", error);
      if (error.response) {
        console.error("Response data:", error.response.data);
        toast.error(`Error: ${error.response.data.message || error.response.statusText}`);
      } else if (error.request) {
        console.error("Request:", error.request);
        toast.error("No response from server. Please check your connection.");
      } else {
        console.error("Error message:", error.message);
        toast.error("Request failed to setup.");
      }
    } finally {
      setIsSubmitting(false);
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
              {/* ... (rest of your form JSX remains the same) ... */}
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
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit Booking"}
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