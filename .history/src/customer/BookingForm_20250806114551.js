// ✅ Updated BookingForm.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useLocation, useNavigate } from "react-router-dom";
import MarketSpaceSelector from "./MarketSpaceSelector";

const BookingForm = () => {
  const [marketName, setMarketName] = useState("");
  const [marketSpaces, setMarketSpaces] = useState([]);
  const [selectedSpacePrice, setSelectedSpacePrice] = useState(0);
  const [selectedSpaceDetails, setSelectedSpaceDetails] = useState(null);
  const [formData, setFormData] = useState({
    marketSpaceId: "",
    quantity: 1,
    startDate: "",
    endDate: "",
  });
  const [totalAmount, setTotalAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const location = useLocation();
  const navigate = useNavigate();
  const selectedMarketId = new URLSearchParams(location.search).get("market");
  const customerId = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")).id : null;

  useEffect(() => {
    if (selectedMarketId) {
      axios.get(`http://localhost:8080/api/markets/${selectedMarketId}`)
        .then((res) => setMarketName(`${res.data.name} - ${res.data.location}`))
        .catch(() => setErrorMessage("Failed to fetch market details."));

      axios.get(`http://localhost:8080/api/market-spaces/by-market/${selectedMarketId}`)
        .then((res) => setMarketSpaces(res.data))
        .catch(() => setErrorMessage("Failed to fetch market spaces."));
    } else {
      setErrorMessage("No market selected.");
    }
  }, [selectedMarketId]);

  const calculateTotalAmount = (startDate, endDate, quantity, pricePerDay) => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const dayDiff = Math.ceil((end - start) / (1000 * 3600 * 24));
      if (dayDiff > 0 && quantity > 0 && pricePerDay > 0) {
        setTotalAmount(dayDiff * pricePerDay * quantity);
      } else {
        setTotalAmount(0);
      }
    } else {
      setTotalAmount(0);
    }
  };

  const handleSpaceSelected = (space) => {
    const { startDate, endDate, quantity } = formData;
    setFormData((prev) => ({ ...prev, marketSpaceId: space.id }));
    setSelectedSpacePrice(space.price);
    setSelectedSpaceDetails(space);
    calculateTotalAmount(startDate, endDate, quantity, space.price);
  };

  const handleQuantityChange = (e) => {
    const quantity = parseInt(e.target.value) || 0;
    const { startDate, endDate } = formData;
    setFormData((prev) => ({ ...prev, quantity }));
    calculateTotalAmount(startDate, endDate, quantity, selectedSpacePrice);
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    const updatedDates = { ...formData, [name]: value };
    setFormData(updatedDates);
    calculateTotalAmount(updatedDates.startDate, updatedDates.endDate, updatedDates.quantity, selectedSpacePrice);
  };

  const isFormValid = formData.marketSpaceId && formData.quantity > 0 && formData.startDate && formData.endDate && new Date(formData.startDate) <= new Date(formData.endDate);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return setErrorMessage("Please fill all required fields correctly.");
    if (!customerId) return setErrorMessage("Customer not logged in.");

    try {
      setSubmitting(true);
      await axios.post("http://localhost:8080/api/bookings", {
        customer: { id: parseInt(customerId) },
        marketSpace: { id: parseInt(formData.marketSpaceId) },
        quantity: formData.quantity,
        startDate: formData.startDate,
        endDate: formData.endDate,
        totalPrice: totalAmount,
      });

      alert("Booking submitted successfully!");
      setFormData({ marketSpaceId: "", quantity: 1, startDate: "", endDate: "" });
      setSelectedSpacePrice(0);
      setSelectedSpaceDetails(null);
      setTotalAmount(0);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Failed to submit booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <h2>Book Space for: <span className="text-primary">{marketName}</span></h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <MarketSpaceSelector marketId={selectedMarketId} onSpaceSelected={handleSpaceSelected} />
            </div>
            {formData.marketSpaceId && (
              <>
                <div className="mb-3">
                  <label className="form-label">Selected Space Details</label>
                  <div className="card p-3">
                    <h5>{selectedSpaceDetails?.name || "No space selected"}</h5>
                    <p><strong>Product Type:</strong> {selectedSpaceDetails?.type || "N/A"}</p>
                    {selectedSpaceDetails?.floor && (
                      <p><strong>Floor:</strong> {
                        selectedSpaceDetails.floor === "1" || selectedSpaceDetails.floor === 1 ? "First Floor" :
                        selectedSpaceDetails.floor === "2" || selectedSpaceDetails.floor === 2 ? "Second Floor" :
                        selectedSpaceDetails.floor === "0" || selectedSpaceDetails.floor === 0 ? "Ground Floor" :
                        selectedSpaceDetails.floor
                      }</p>
                    )}
                    <p><strong>Price:</strong> TZS {selectedSpacePrice.toLocaleString()} per unit</p>
                  </div>
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Start Date</label>
                    <input type="date" name="startDate" className="form-control" value={formData.startDate} onChange={handleDateChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">End Date</label>
                    <input type="date" name="endDate" className="form-control" value={formData.endDate} onChange={handleDateChange} required />
                  </div>
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Quantity</label>
                    <input type="number" name="quantity" className="form-control" min="1" value={formData.quantity} onChange={handleQuantityChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Price per Unit</label>
                    <input type="text" className="form-control" value={`TZS ${selectedSpacePrice.toLocaleString()}`} readOnly />
                  </div>
                </div>

                <div className="row mb-3">
                  <div className="col-md-12">
                    <div className="alert alert-info">
                      <h5 className="mb-0">Total Amount: TZS {totalAmount.toLocaleString()}</h5>
                    </div>
                  </div>
                </div>

                {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}

                <div className="d-flex justify-content-between">
                  <button type="button" className="btn btn-secondary" onClick={() => { if (window.confirm("Cancel this booking?")) navigate("/browse-market"); }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={submitting || !isFormValid}>{submitting ? "Submitting..." : "Submit Booking"}</button>
                </div>
              </>
            )}
          </form>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default BookingForm;