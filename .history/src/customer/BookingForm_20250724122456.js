import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import { useLocation, useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";

const BookingForm = () => {
  const [marketSpaces, setMarketSpaces] = useState([]);
  const [marketName, setMarketName] = useState("");
  const [selectedSpacePrice, setSelectedSpacePrice] = useState(0);
  const [formData, setFormData] = useState({
    marketSpaceId: "",
    quantity: 1,
    startDate: "",
    endDate: "",
  });
  const [totalAmount, setTotalAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const selectedMarketId = new URLSearchParams(location.search).get("market");
  const customerId = localStorage.getItem("customerId");

  useEffect(() => {
    if (selectedMarketId) {
      const fetchMarketDetails = async () => {
        try {
          const marketResponse = await axios.get(
            `http://localhost:8080/api/markets/${selectedMarketId}`
          );
          setMarketName(
            `${marketResponse.data.name} - ${marketResponse.data.location}`
          );

          const spacesResponse = await axios.get(
            `http://localhost:8080/api/market-spaces/by-market/${selectedMarketId}`
          );
          setMarketSpaces(spacesResponse.data);
        } catch (err) {
          console.error(err);
          toast.error("Failed to fetch market details.");
        }
      };
      fetchMarketDetails();
    } else {
      toast.error("No market selected.");
    }
  }, [selectedMarketId]);

  const handleSpaceChange = (e) => {
    const spaceId = parseInt(e.target.value);
    const selectedSpace = marketSpaces.find((space) => space.id === spaceId);

    setFormData((prev) => ({ ...prev, marketSpaceId: spaceId }));

    if (selectedSpace) {
      setSelectedSpacePrice(selectedSpace.price);
      calculateTotalAmount(
        formData.startDate,
        formData.endDate,
        formData.quantity,
        selectedSpace.price
      );
    } else {
      setSelectedSpacePrice(0);
      setTotalAmount(0);
    }
  };

  const handleQuantityChange = (e) => {
    const quantity = parseInt(e.target.value) || 0;
    setFormData((prev) => ({ ...prev, quantity }));
    calculateTotalAmount(
      formData.startDate,
      formData.endDate,
      quantity,
      selectedSpacePrice
    );
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    calculateTotalAmount(
      name === "startDate" ? value : formData.startDate,
      name === "endDate" ? value : formData.endDate,
      formData.quantity,
      selectedSpacePrice
    );
  };

  const calculateTotalAmount = (startDate, endDate, quantity, pricePerDay) => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const timeDiff = end - start;
      const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

      if (dayDiff > 0 && quantity > 0 && pricePerDay > 0) {
        const total = dayDiff * pricePerDay * quantity;
        setTotalAmount(total);
      } else {
        setTotalAmount(0);
      }
    } else {
      setTotalAmount(0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { marketSpaceId, quantity, startDate, endDate } = formData;

    if (!marketSpaceId || !quantity || !startDate || !endDate) {
      toast.error("Please fill all required fields.");
      return;
    }

    if (!customerId) {
      toast.error("Customer not logged in.");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      toast.error("Start date cannot be after end date.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        customer: { id: parseInt(customerId) },
        marketSpace: { id: parseInt(marketSpaceId) },
        quantity: parseInt(quantity),
        startDate,
        endDate,
        totalPrice: totalAmount,
      };

      await axios.post("http://localhost:8080/api/bookings", payload);
      toast.success("Booking submitted successfully!");

      setFormData({
        marketSpaceId: "",
        quantity: 1,
        startDate: "",
        endDate: "",
      });
      setTotalAmount(0);

      setTimeout(() => {
        navigate("/browse-market");
      }, 1500);
    } catch (error) {
      console.error("Booking error:", error);
      toast.error("Failed to submit booking.");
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
          <h2>
            Book Space for: <span className="text-primary">{marketName}</span>
          </h2>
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
                      {space.name} - {space.number} - TZS{" "}
                      {space.price.toLocaleString()}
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
                  required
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
                  <h5 className="mb-0">
                    Total Amount: TZS {totalAmount.toLocaleString()}
                  </h5>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-between">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (
                    window.confirm("Are you sure you want to cancel this booking?")
                  ) {
                    navigate("/browse-market");
                  }
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Booking"}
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
