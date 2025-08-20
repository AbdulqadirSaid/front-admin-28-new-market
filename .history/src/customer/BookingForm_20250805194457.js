import React, { useState, useEffect } from "react";
import axios from "axios";

const MINIMUM_BOOKING_DAYS = 30;

const BookingForm = () => {
  const [marketSpaces, setMarketSpaces] = useState([]);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [formData, setFormData] = useState({
    marketSpaceId: "",
    quantity: 1,
    startDate: "",
    endDate: "",
  });
  const [totalPrice, setTotalPrice] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [availableSpaces, setAvailableSpaces] = useState(0);

  useEffect(() => {
    // Fetch market spaces - example marketId = 1
    axios
      .get("http://localhost:8080/api/market-spaces/by-market/1")
      .then((res) => setMarketSpaces(res.data))
      .catch(() => setErrorMessage("Failed to load market spaces"));
  }, []);

  useEffect(() => {
    if (selectedSpace && formData.startDate && formData.endDate) {
      const days =
        (new Date(formData.endDate) - new Date(formData.startDate)) /
          (1000 * 3600 * 24) +
        1;

      if (days >= MINIMUM_BOOKING_DAYS && formData.quantity > 0) {
        setTotalPrice(days * selectedSpace.price * formData.quantity);
        setErrorMessage("");
      } else {
        setTotalPrice(0);
        setErrorMessage(
          `Booking must be at least ${MINIMUM_BOOKING_DAYS} days and quantity > 0`
        );
      }
    }
  }, [selectedSpace, formData]);

  const handleSpaceSelect = (e) => {
    const spaceId = e.target.value;
    const space = marketSpaces.find((s) => s.id.toString() === spaceId);
    setSelectedSpace(space || null);
    setFormData((prev) => ({ ...prev, marketSpaceId: spaceId, quantity: 1 }));
    setTotalPrice(0);
    setSuccessMessage("");
    setErrorMessage("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSuccessMessage("");
    setErrorMessage("");
  };

  const validateForm = () => {
    if (!selectedSpace) {
      setErrorMessage("Please select a market space.");
      return false;
    }
    if (!formData.startDate || !formData.endDate) {
      setErrorMessage("Please select start and end dates.");
      return false;
    }
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const days = (end - start) / (1000 * 3600 * 24) + 1;
    if (days < MINIMUM_BOOKING_DAYS) {
      setErrorMessage(`Booking must be at least ${MINIMUM_BOOKING_DAYS} days.`);
      return false;
    }
    if (formData.quantity < 1 || formData.quantity > selectedSpace.totalSpaces) {
      setErrorMessage("Invalid quantity selected.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      // Example payload matching backend model
      const payload = {
        customer: { id: 1 }, // Replace with logged in user id
        marketSpace: { id: selectedSpace.id },
        quantity: formData.quantity,
        startDate: formData.startDate,
        endDate: formData.endDate,
        totalPrice: totalPrice,
      };

      await axios.post("http://localhost:8080/api/bookings", payload);

      setSuccessMessage("Booking created successfully!");
      setErrorMessage("");
      setFormData({
        marketSpaceId: "",
        quantity: 1,
        startDate: "",
        endDate: "",
      });
      setSelectedSpace(null);
      setTotalPrice(0);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Failed to create booking"
      );
      setSuccessMessage("");
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "auto", padding: "20px" }}>
      <h2>Book Market Space</h2>
      {errorMessage && (
        <div style={{ color: "red", marginBottom: "10px" }}>{errorMessage}</div>
      )}
      {successMessage && (
        <div style={{ color: "green", marginBottom: "10px" }}>{successMessage}</div>
      )}
      <form onSubmit={handleSubmit}>
        <label>
          Select Market Space:
          <select
            value={formData.marketSpaceId}
            onChange={handleSpaceSelect}
            required
          >
            <option value="">-- Choose space --</option>
            {marketSpaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name} - TZS {space.price.toLocaleString()} per day
              </option>
            ))}
          </select>
        </label>

        {selectedSpace && (
          <div style={{ marginTop: "20px" }}>
            <img
              src={selectedSpace.imageUrl || "https://via.placeholder.com/400x200"}
              alt={selectedSpace.name}
              style={{ width: "100%", maxHeight: "200px", objectFit: "cover" }}
            />
            <p>
              <strong>Available Spaces:</strong> {selectedSpace.totalSpaces}
            </p>
            <p>
              <strong>Price per Day:</strong> TZS {selectedSpace.price.toLocaleString()}
            </p>
          </div>
        )}

        <label>
          Start Date:
          <input
            type="date"
            name="startDate"
            min={new Date().toISOString().split("T")[0]}
            value={formData.startDate}
            onChange={handleInputChange}
            required
          />
        </label>

        <label>
          End Date:
          <input
            type="date"
            name="endDate"
            min={formData.startDate || new Date().toISOString().split("T")[0]}
            value={formData.endDate}
            onChange={handleInputChange}
            required
          />
        </label>

        <label>
          Quantity:
          <input
            type="number"
            name="quantity"
            min={1}
            max={selectedSpace?.totalSpaces || 1}
            value={formData.quantity}
            onChange={handleInputChange}
            required
          />
        </label>

        <p>
          <strong>Total Price:</strong> TZS {totalPrice.toLocaleString()}
        </p>

        <button type="submit" disabled={!selectedSpace || totalPrice === 0}>
          Book Now
        </button>
      </form>
    </div>
  );
};

export default BookingForm;
