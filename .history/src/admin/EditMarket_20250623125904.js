import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets";

const EditMarket = () => {
  const { id } = useParams(); // Get the market ID from the URL
  const [market, setMarket] = useState({
    name: "",
    location: "",
    status: "Active", // Default status
    image: null, // For image upload
  });
  const navigate = useNavigate();

  const fetchMarket = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/${id}`);
      setMarket(res.data);
    } catch (error) {
      toast.error("Failed to load market details");
      console.error(error);
    }
  }, [id]);

  useEffect(() => {
    fetchMarket();
  }, [fetchMarket]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setMarket({ ...market, [name]: value });
  };

  const handleImageChange = (e) => {
    setMarket({ ...market, image: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", market.name);
    formData.append("location", market.location);
    formData.append("status", market.status);
    if (market.image) {
      formData.append("image", market.image);
    }

    try {
      await axios.put(`${API_BASE_URL}/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Market updated successfully");
      navigate("/manage-markets"); // Redirect to manage markets
    } catch (error) {
      toast.error("Failed to update market");
      console.error(error);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4">
          <div className="container bg-white p-4 rounded shadow">
            <h2 className="text-primary mb-4">Edit Market</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Market Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="name"
                  value={market.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  className="form-control"
                  name="location"
                  value={market.location}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  name="status"
                  value={market.status}
                  onChange={handleInputChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Image</label>
                <input
                  type="file"
                  className="form-control"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                {market.image && (
                  <img
                    src={`data:image/png;base64,${market.image}`}
                    alt={`Market ${market.name}`}
                    style={{ width: "100px", height: "100px", marginTop: "10px" }}
                  />
                )}
              </div>
              <button type="submit" className="btn btn-primary me-2">
                Update Market
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/manage-markets")}
              >
                Cancel
              </button>
            </form>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
};

export default EditMarket;
