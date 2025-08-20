import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets/upload";

const AddMarket = () => {
  const [market, setMarket] = useState({
    name: "",
    location: "",
    ownerId: "",  // You must select or input ownerId
    status: "Active", // default status
    image: null,
  });
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setMarket({ ...market, [name]: value });
  };

  const handleImageChange = (e) => {
    setMarket({ ...market, image: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!market.ownerId) {
      toast.error("Please provide an owner ID");
      return;
    }

    const formData = new FormData();
    formData.append("name", market.name);
    formData.append("location", market.location);
    formData.append("ownerId", market.ownerId);  // must match backend param name
    formData.append("status", market.status); // new status param
    if (market.image) {
      formData.append("image", market.image);
    }

    try {
      await axios.post(API_BASE_URL, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Market added successfully");
      navigate("/manage-markets");
    } catch (error) {
      toast.error("Failed to add market");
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
            <h2 className="text-primary mb-4">Add New Market</h2>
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
                <label className="form-label">Owner ID</label>
                <input
                  type="number"
                  className="form-control"
                  name="ownerId"
                  value={market.ownerId}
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
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Add Market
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

export default AddMarket;
