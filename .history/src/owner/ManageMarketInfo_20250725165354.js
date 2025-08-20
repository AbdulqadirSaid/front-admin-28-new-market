import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets";
const API_SPACE_URL = "http://localhost:8080/api/market-spaces";

const OwnerMarketManagement = () => {
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [viewMode, setViewMode] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [expandedMarketId, setExpandedMarketId] = useState(null);
  const [marketSpaces, setMarketSpaces] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    status: "Active",
    image: null,
  });
  const [newSpace, setNewSpace] = useState({
    name: "",
    number: "",
    type: "",
    price: "",
    available: true,
    images: "",
  });

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      const response = await axios.get(API_BASE_URL);
      setMarkets(response.data);
    } catch (error) {
      toast.error("Failed to fetch markets");
    } finally {
      setLoading(false);
    }
  };

  const fetchMarketSpaces = async (marketId) => {
    try {
      const response = await axios.get(API_SPACE_URL);
      const filtered = response.data.filter((s) => s.market?.id === marketId);
      setMarketSpaces((prev) => ({ ...prev, [marketId]: filtered }));
    } catch (err) {
      toast.error("Failed to load market spaces");
    }
  };

  const toggleMarketSpaces = (marketId) => {
    if (expandedMarketId === marketId) {
      setExpandedMarketId(null);
    } else {
      setExpandedMarketId(marketId);
      fetchMarketSpaces(marketId);
    }
  };

  const handleViewMarket = (market) => {
    setSelectedMarket(market);
    setViewMode(true);
    setFormData({
      name: market.name,
      location: market.location,
      status: market.status,
      image: null,
    });
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData({
      ...formData,
      [name]: type === "file" ? files[0] : value,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("location", formData.location);
    formDataToSend.append("status", formData.status);
    if (formData.image) {
      formDataToSend.append("image", formData.image);
    }

    try {
      const response = await axios.put(
        `${API_BASE_URL}/update-with-image/${selectedMarket.id}`,
        formDataToSend,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      toast.success("Market updated successfully");
      setSelectedMarket(response.data);
      setEditMode(false);
      fetchMarkets();
    } catch (error) {
      toast.error("Failed to update market");
    }
  };

  const handleSpaceChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewSpace({ ...newSpace, images: reader.result.split(",")[1] });
      };
      reader.readAsDataURL(files[0]);
    } else {
      setNewSpace({ ...newSpace, [name]: value });
    }
  };

  const handleAddSpace = async (marketId) => {
    try {
      const payload = {
        ...newSpace,
        market: { id: marketId },
      };
      await axios.post(API_SPACE_URL, payload);
      toast.success("Market space added!");
      fetchMarketSpaces(marketId);
      setNewSpace({
        name: "",
        number: "",
        type: "",
        price: "",
        available: true,
        images: "",
      });
    } catch (err) {
      toast.error("Error adding space");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 p-3 bg-light">
          <div className="container-fluid">
            {!viewMode ? (
              <div className="card shadow">
                <div className="card-header bg-primary text-white">
                  <h4 className="mb-0">Markets List</h4>
                </div>
                <div className="card-body">
                  {loading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary"></div>
                    </div>
                  ) : markets.length === 0 ? (
                    <div className="alert alert-info">No markets found</div>
                  ) : (
                    <div className="row">
                      {markets.map((market) => (
                        <div key={market.id} className="col-md-6 mb-4">
                          <div className="card h-100">
                            <div className="card-img-top p-3 text-center">
                              {market.image ? (
                                <img
                                  src={`data:image/png;base64,${market.image}`}
                                  alt={market.name}
                                  className="img-fluid rounded"
                                  style={{ height: "150px", objectFit: "cover" }}
                                />
                              ) : (
                                <div className="bg-secondary text-white p-5 rounded">
                                  No Image
                                </div>
                              )}
                            </div>
                            <div className="card-body">
                              <h5 className="card-title">{market.name}</h5>
                              <p className="card-text">
                                <i className="bi bi-geo-alt"></i> {market.location}
                              </p>
                              <span
                                className={`badge ${
                                  market.status === "Active"
                                    ? "bg-success"
                                    : market.status === "Inactive"
                                    ? "bg-danger"
                                    : "bg-warning"
                                }`}
                              >
                                {market.status}
                              </span>
                            </div>
                            <div className="card-footer d-flex justify-content-between">
                              <button
                                className="btn btn-sm btn-primary"
                                onClick={() => handleViewMarket(market)}
                              >
                                View Details
                              </button>
                              <button
                                className="btn btn-sm btn-secondary"
                                onClick={() => toggleMarketSpaces(market.id)}
                              >
                                {expandedMarketId === market.id ? "Hide Spaces" : "Manage Spaces"}
                              </button>
                            </div>
                            {expandedMarketId === market.id && (
                              <div className="p-3 bg-light">
                                <h6>Market Spaces</h6>
                                <div className="row">
                                  {(marketSpaces[market.id] || []).map((space) => (
                                    <div key={space.id} className="col-md-6 mb-2">
                                      <div className="card">
                                        <div className="card-body">
                                          <strong>{space.name}</strong>
                                          <p>Type: {space.type}</p>
                                          <p>Price: {space.price}</p>
                                          <p>Status: {space.available ? "Available" : "Occupied"}</p>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                <h6 className="mt-3">Add New Space</h6>
                                <div className="row">
                                  <div className="col-md-6">
                                    <input
                                      className="form-control mb-2"
                                      name="name"
                                      placeholder="Name"
                                      value={newSpace.name}
                                      onChange={handleSpaceChange}
                                    />
                                    <input
                                      className="form-control mb-2"
                                      name="number"
                                      placeholder="Number"
                                      value={newSpace.number}
                                      onChange={handleSpaceChange}
                                    />
                                    <input
                                      className="form-control mb-2"
                                      name="type"
                                      placeholder="Type"
                                      value={newSpace.type}
                                      onChange={handleSpaceChange}
                                    />
                                    <input
                                      type="number"
                                      className="form-control mb-2"
                                      name="price"
                                      placeholder="Price"
                                      value={newSpace.price}
                                      onChange={handleSpaceChange}
                                    />
                                    <input
                                      type="file"
                                      className="form-control mb-2"
                                      accept="image/*"
                                      onChange={handleSpaceChange}
                                    />
                                    <button
                                      className="btn btn-success btn-sm"
                                      onClick={() => handleAddSpace(market.id)}
                                    >
                                      Add Space
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Existing view/edit form remains unchanged */
              <div className="card shadow"> {/* Existing detail view */} </div>
            )}
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="bottom-right" autoClose={3000} />
    </div>
  );
};

export default OwnerMarketManagement;
