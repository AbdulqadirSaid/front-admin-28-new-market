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
  const [formData, setFormData] = useState({
    marketSpaceId: "",
    quantity: "",
    startDate: "",
    endDate: "",
  });

  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const selectedMarketId = params.get("market");

  useEffect(() => {
    if (selectedMarketId) {
      // Get market details
      axios
        .get(`http://localhost:8080/api/markets/${selectedMarketId}`)
        .then((res) => {
          setMarketName(`${res.data.name} - ${res.data.location}`);
        })
        .catch((err) => {
          console.error(err);
          toast.error("Failed to fetch market details.");
        });

      // Get market spaces
      axios
        .get(
          `http://localhost:8080/api/market-spaces/by-market/${selectedMarketId}`
        )
        .then((res) => {
          setMarketSpaces(res.data);
        })
        .catch((err) => {
          console.error(err);
          toast.error("Failed to load market spaces.");
        });
    } else {
      toast.error("No market selected.");
    }
  }, [selectedMarketId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { marketSpaceId, quantity, startDate, endDate } = formData;

    if (!marketSpaceId || !quantity || !startDate || !endDate) {
      toast.error("Please fill all required fields.");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      toast.error("Start date cannot be after end date.");
      return;
    }

    try {
      await axios.post("http://localhost:8080/api/bookings", {
        marketSpaceId,
        quantity,
        startDate,
        endDate,
      });

      toast.success("Booking submitted successfully!");
      setFormData({
        marketSpaceId: "",
        quantity: "",
        startDate: "",
        endDate: "",
      });
    } catch (error) {
      console.error("Booking error:", error);
      toast.error("Failed to submit booking.");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main
          className="flex-grow-1 p-4"
          style={{ backgroundColor: "#f8f9fa" }}
        >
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
            </div>

            <div className="d-flex justify-content-between">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (
                    window.confirm(
                      "Are you sure you want to cancel this booking?"
                    )
                  ) {
                    navigate("/markets"); // or "/dashboard", "/manage-market", etc.
                  }
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Submit Booking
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
