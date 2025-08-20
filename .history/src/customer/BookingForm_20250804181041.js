import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useLocation, useNavigate } from "react-router-dom";
import MarketSpaceSelector from "./MarketSpaceSelector";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const BookingForm = () => {
  const [marketName, setMarketName] = useState("");
  const [marketSpaces, setMarketSpaces] = useState([]);
  const [bookedSpaces, setBookedSpaces] = useState([]);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [formData, setFormData] = useState({
    marketSpaceId: "",
    quantity: 1,
    startDate: "",
    endDate: "",
  });
  const [totalPrice, setTotalPrice] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [availableSpaces, setAvailableSpaces] = useState(0);
  const [selectedDays, setSelectedDays] = useState(0);

  const location = useLocation();
  const navigate = useNavigate();
  const selectedMarketId = new URLSearchParams(location.search).get("market");
  const customerId = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user")).id
    : null;

  useEffect(() => {
    if (selectedMarketId) {
      fetchMarketData();
    }
  }, [selectedMarketId]);

  const fetchMarketData = async () => {
    try {
      // Fetch market details
      const marketRes = await axios.get(`http://localhost:8080/api/markets/${selectedMarketId}`);
      setMarketName(`${marketRes.data.name} - ${marketRes.data.location}`);

      // Fetch market spaces
      const spacesRes = await axios.get(`http://localhost:8080/api/market-spaces/by-market/${selectedMarketId}`);
      setMarketSpaces(spacesRes.data);

      // Fetch booked spaces
      const bookingsRes = await axios.get(`http://localhost:8080/api/bookings/market-space/${selectedMarketId}`);
      setBookedSpaces(bookingsRes.data);
    } catch (error) {
      toast.error("Failed to fetch market data");
    }
  };

  useEffect(() => {
    if (selectedSpace) {
      updateSpaceAvailability();
    }
  }, [selectedSpace, formData.startDate, formData.endDate, bookedSpaces]);

  const updateSpaceAvailability = () => {
    if (!selectedSpace) return;

    // Calculate overlapping bookings
    const overlappingBookings = bookedSpaces.filter(booking => {
      if (booking.marketSpace.id !== selectedSpace.id) return false;
      
      // If no dates selected, consider all bookings
      if (!formData.startDate || !formData.endDate) return true;
      
      return !(
        new Date(booking.endDate) < new Date(formData.startDate) || 
        new Date(booking.startDate) > new Date(formData.endDate)
      );
    });

    const bookedQuantity = overlappingBookings.reduce(
      (sum, booking) => sum + booking.quantity, 0
    );

    setAvailableSpaces(selectedSpace.totalSpaces - bookedQuantity);

    // Calculate selected days if dates are set
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const days = Math.ceil((end - start) / (1000 * 3600 * 24)) + 1;
      setSelectedDays(days);
    } else {
      setSelectedDays(0);
    }
  };

  const calculateTotalPrice = (startDate, endDate, quantity, pricePerDay) => {
    if (startDate && endDate && pricePerDay) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const dayDiff = Math.ceil((end - start) / (1000 * 3600 * 24)) + 1;
      return dayDiff * pricePerDay * quantity;
    }
    return 0;
  };

  const handleSpaceSelected = (space) => {
    setSelectedSpace(space);
    setFormData(prev => ({
      ...prev,
      marketSpaceId: space.id,
      quantity: 1
    }));
    setTotalPrice(0);
    setSelectedDays(0);
  };

  const handleQuantityChange = (e) => {
    const quantity = parseInt(e.target.value) || 0;
    setFormData(prev => ({ ...prev, quantity }));
    
    if (selectedSpace && formData.startDate && formData.endDate) {
      const newTotalPrice = calculateTotalPrice(
        formData.startDate,
        formData.endDate,
        quantity,
        selectedSpace.price
      );
      setTotalPrice(newTotalPrice);
    }
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear errors
    setErrorMessage("");

    // Validate dates
    if (name === "startDate" && value) {
      const today = new Date().toISOString().split("T")[0];
      if (value < today) {
        setErrorMessage("Start date cannot be in the past");
        return;
      }
    }

    if (formData.startDate && formData.endDate) {
      if (new Date(formData.endDate) < new Date(formData.startDate)) {
        setErrorMessage("End date must be after start date");
        return;
      }
    }

    // Recalculate price when dates change
    if (selectedSpace && formData.startDate && formData.endDate) {
      const newTotalPrice = calculateTotalPrice(
        name === "startDate" ? value : formData.startDate,
        name === "endDate" ? value : formData.endDate,
        formData.quantity,
        selectedSpace.price
      );
      setTotalPrice(newTotalPrice);
    }
  };

  const isFormValid = () => {
    return (
      formData.marketSpaceId &&
      formData.quantity > 0 &&
      formData.quantity <= availableSpaces &&
      formData.startDate &&
      formData.endDate &&
      new Date(formData.endDate) >= new Date(formData.startDate) &&
      !errorMessage
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isFormValid()) {
      setErrorMessage("Please fill all fields correctly");
      return;
    }

    if (!customerId) {
      setErrorMessage("Please login to make a booking");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        customer: { id: customerId },
        marketSpace: { id: parseInt(formData.marketSpaceId) },
        quantity: parseInt(formData.quantity),
        startDate: formData.startDate,
        endDate: formData.endDate,
        totalPrice: totalPrice,
        status: "PENDING" // Add initial status
      };

      await axios.post("http://localhost:8080/api/bookings", payload);

      toast.success("Booking created successfully!");
      
      // Reset form
      setFormData({
        marketSpaceId: "",
        quantity: 1,
        startDate: "",
        endDate: "",
      });
      setSelectedSpace(null);
      setTotalPrice(0);
      setSelectedDays(0);

      // Refresh data
      await fetchMarketData();

    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create booking");
    } finally {
      setSubmitting(false);
    }
  };

  // Function to handle booking cancellation
  const handleCancelBooking = async (bookingId) => {
    try {
      await axios.delete(`http://localhost:8080/api/bookings/${bookingId}`);
      toast.success("Booking cancelled successfully!");
      await fetchMarketData(); // Refresh data
    } catch (error) {
      toast.error("Failed to cancel booking");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <h2>
            Book Space for: <span className="text-primary">{marketName}</span>
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <MarketSpaceSelector
                marketId={selectedMarketId}
                onSpaceSelected={handleSpaceSelected}
                bookedSpaces={bookedSpaces}
                selectedStartDate={formData.startDate}
                selectedEndDate={formData.endDate}
              />
            </div>

            {formData.marketSpaceId && (
              <>
                <div className="mb-3">
                  <label className="form-label">Selected Space</label>
                  <div className="d-flex align-items-center">
                    <input
                      type="text"
                      className="form-control me-2"
                      value={selectedSpace?.name || ""}
                      readOnly
                    />
                    {selectedSpace?.images?.length > 0 && (
                      <img 
                        src={selectedSpace.images[0]} 
                        alt={selectedSpace.name}
                        className="img-thumbnail"
                        style={{ width: "50px", height: "50px" }}
                      />
                    )}
                  </div>
                  <div className="mt-1">
                    <small>
                      Total Capacity: {selectedSpace.totalSpaces} spaces | 
                      Available: {availableSpaces} spaces
                    </small>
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
                      required
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      name="endDate"
                      className="form-control"
                      value={formData.endDate}
                      onChange={handleDateChange}
                      required
                      min={formData.startDate || new Date().toISOString().split("T")[0]}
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
                      max={availableSpaces}
                      value={formData.quantity}
                      onChange={handleQuantityChange}
                      required
                    />
                    <div className="mt-1">
                      {formData.quantity > availableSpaces ? (
                        <span className="text-danger">
                          Only {availableSpaces} spaces available
                        </span>
                      ) : (
                        <span className="text-success">
                          {availableSpaces} spaces available
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Price per Unit</label>
                    <input
                      type="text"
                      className="form-control"
                      value={
                        selectedSpace
                          ? `TZS ${selectedSpace.price.toLocaleString()} per day`
                          : "N/A"
                      }
                      readOnly
                    />
                  </div>
                </div>

                <div className="mb-4 p-3 bg-light rounded">
                  <h5 className="mb-1">Booking Summary</h5>
                  <div className="d-flex justify-content-between">
                    <span>Selected Days:</span>
                    <strong>{selectedDays} days</strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span>Total Price:</span>
                    <strong>TZS {totalPrice.toLocaleString()}</strong>
                  </div>
                </div>

                {errorMessage && (
                  <div className="alert alert-danger">{errorMessage}</div>
                )}

                <div className="d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigate("/browse-market")}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting || !isFormValid()}
                  >
                    {submitting ? "Processing..." : "Confirm Booking"}
                  </button>
                </div>
              </>
            )}
          </form>

          {/* Display user's bookings with cancel option */}
          {customerId && (
            <div className="mt-5">
              <h4>Your Bookings</h4>
              {bookedSpaces
                .filter(booking => booking.customer.id === customerId)
                .map(booking => (
                  <div key={booking.id} className="card mb-3">
                    <div className="card-body">
                      <h5 className="card-title">{booking.marketSpace.name}</h5>
                      <p className="card-text">
                        {booking.quantity} spaces · {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                      </p>
                      <p className="card-text">
                        Status: <span className={`badge ${booking.status === 'APPROVED' ? 'bg-success' : 'bg-warning'}`}>
                          {booking.status}
                        </span>
                      </p>
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        className="btn btn-sm btn-danger"
                        disabled={booking.status !== 'PENDING'}
                      >
                        Cancel Booking
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default BookingForm;