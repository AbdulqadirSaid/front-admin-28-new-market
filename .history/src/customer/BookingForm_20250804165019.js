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
  // ... (hifadhi vigezo vyako vya awali kama ulivyo navyo)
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
  const [successMessage, setSuccessMessage] = useState("");
  const [availableSpaces, setAvailableSpaces] = useState(0);

  // ... (hifadhi useEffect zako za awali)

  const calculateTotalPrice = (startDate, endDate, quantity, pricePerDay) => {
    if (startDate && endDate && pricePerDay) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const dayDiff = Math.ceil((end - start) / (1000 * 3600 * 24)) + 1;
      return dayDiff * pricePerDay * quantity;
    }
    return 0;
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    const startDate = name === "startDate" ? value : formData.startDate;
    const endDate = name === "endDate" ? value : formData.endDate;

    setFormData(prev => ({ ...prev, [name]: value }));

    // Validate dates
    if (name === "startDate" && value) {
      const today = new Date().toISOString().split("T")[0];
      if (value < today) {
        setErrorMessage("Start date cannot be in the past");
        return;
      }
    }

    if (startDate && endDate) {
      if (new Date(endDate) < new Date(startDate)) {
        setErrorMessage("End date must be after start date");
        return;
      }
    }

    if (selectedSpace) {
      const newTotalPrice = calculateTotalPrice(
        startDate,
        endDate,
        formData.quantity,
        selectedSpace.price
      );
      setTotalPrice(newTotalPrice);
    }
  };

  // ... (hifadhi functions zako zingine kama awali)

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
              />
            </div>

            {/* ... (hifadhi sehemu zako zote za form kama awali) */}

            {selectedSpace?.images?.length > 0 && (
              <div className="mb-3">
                <label className="form-label">Space Images</label>
                <div className="d-flex flex-wrap gap-2">
                  {selectedSpace.images.map((img, index) => (
                    <img 
                      key={index}
                      src={img.url}
                      alt={`Space ${index + 1}`}
                      className="img-thumbnail"
                      style={{ width: "150px", height: "150px", objectFit: "cover" }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* ... (hifadhi sehemu zingine za form kama awali) */}
          </form>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default BookingForm;