import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets";

const ManageMarketInfo = () => {
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    status: "Active",
    image: null,
    ownerId: null,
  });

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      const response = await axios.get(API_BASE_URL);
      setMarkets(response.data);
    } catch (error) {
      setError("Failed to fetch markets");
      toast.error("Failed to fetch markets");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData({
      ...formData,
      [name]: type === "file" ? files[0] : value,
    });
  };

  const handleEdit = (market) => {
    setSelectedMarket(market);
    setFormData({
      name: market.name,
      location: market.location,
      status: market.status,
      image: null,
      ownerId: market.owner.id,
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this market?")) {
      try {
        await axios.delete(`${API_BASE_URL}/${id}`);
        toast.success("Market deleted successfully");
        fetchMarkets();
      } catch (error) {
        toast.error("Failed to delete market");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("location", formData.location);
    formDataToSend.append("status", formData.status);
    formDataToSend.append("ownerId", formData.ownerId);
    if (formData.image) {
      formDataToSend.append("image", formData.image);
    }

    try {
      if (selectedMarket) {
        await axios.put(`${API_BASE_URL}/update-with-image/${selectedMarket.id}`, formDataToSend, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        toast.success("Market updated successfully");
      } else {
        await axios.post(`${API_BASE_URL}/upload`, formDataToSend, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        toast.success("Market added successfully");
      }
      fetchMarkets();
      resetForm();
    } catch (error) {
      toast.error("Failed to save market");
    }
  };

  const resetForm = () => {
    setSelectedMarket(null);
    setFormData({
      name: "",
      location: "",
      status: "Active",
      image: null,
      ownerId: null,
    });
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-3">
          <div className="container-fluid">
            <div className="card shadow mb-4">
              <div className="card-header py-3 d-flex justify-content-between align-items-center">
                <h5 className="m-0 font-weight-bold">Manage Market Information</h5>
                <button className="btn btn-primary" onClick={resetForm}>
                  Add New Market
                </button>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Market Name</label>
                      <input
                        type="text"
                        className="form-control"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Location</label>
                      <input
                        type="text"
                        className="form-control"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Status</label>
                      <select
                        className="form-select"
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Upload Image</label>
                      <input
                        type="file"
                        className="form-control"
                        name="image"
                        onChange={handleChange}
                        accept="image/*"
                      />
                    </div>
                  </div>
                  <div className="d-flex justify-content-end">
                    <button type="submit" className="btn btn-success">
                      {selectedMarket ? "Update Market" : "Add Market"}
                    </button>
                  </div>
                </form>
                {loading ? (
                  <div className="text-center">Loading...</div>
                ) : error ? (
                  <div className="alert alert-danger">{error}</div>
                ) : markets.length === 0 ? (
                  <div className="alert alert-info">No markets found.</div>
                ) : (
                  <div className="table-responsive mt-4">
                    <table className="table table-bordered">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Location</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {markets.map((market) => (
                          <tr key={market.id}>
                            <td>{market.name}</td>
                            <td>{market.location}</td>
                            <td>
                              <span className={`badge ${market.status === "Active" ? "bg-success" : "bg-danger"}`}>
                                {market.status}
                              </span>
                            </td>
                            <td>
                              <button
                                onClick={() => handleEdit(market)}
                                className="btn btn-warning btn-sm me-1"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(market.id)}
                                className="btn btn-danger btn-sm"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer />
    </div>
  );
};

export default ManageMarketInfo;
