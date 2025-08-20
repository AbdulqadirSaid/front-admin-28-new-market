// OwnerMarketManagement.js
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
  const [manageMode, setManageMode] = useState(false);
  const [marketSpaces, setMarketSpaces] = useState([]);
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

  const fetchSpacesByMarket = async (marketId) => {
    try {
      const response = await axios.get(`${API_SPACE_URL}/by-market/${marketId}`);
      setMarketSpaces(response.data);
    } catch (err) {
      toast.error("Failed to load market spaces");
    }
  };

  const handleViewDetails = async (market) => {
    setSelectedMarket(market);
    setViewMode(true);
    setManageMode(false);
    await fetchSpacesByMarket(market.id);
  };

  const handleManageSpaces = async (market) => {
    setSelectedMarket(market);
    setManageMode(true);
    setViewMode(false);
    await fetchSpacesByMarket(market.id);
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

  const handleAddSpace = async () => {
    try {
      const payload = {
        ...newSpace,
        market: { id: selectedMarket.id },
      };
      await axios.post(API_SPACE_URL, payload);
      toast.success("Market space added!");
      fetchSpacesByMarket(selectedMarket.id);
      setNewSpace({ name: "", number: "", type: "", price: "", available: true, images: "" });
    } catch (err) {
      toast.error("Failed to add space");
    }
  };

  const handleDeleteSpace = async (spaceId) => {
    try {
      await axios.delete(`${API_SPACE_URL}/${spaceId}`);
      toast.success("Space deleted");
      fetchSpacesByMarket(selectedMarket.id);
    } catch (err) {
      toast.error("Failed to delete space");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 p-3 bg-light">
          <div className="container-fluid">
            {!viewMode && !manageMode ? (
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
                          <div className="bg-secondary text-white p-5 rounded">No Image</div>
                        )}
                      </div>
                      <div className="card-body">
                        <h5 className="card-title">{market.name}</h5>
                        <p className="card-text">
                          <i className="bi bi-geo-alt"></i> {market.location}
                        </p>
                        <span className={`badge ${
                          market.status === "Active"
                            ? "bg-success"
                            : market.status === "Inactive"
                            ? "bg-danger"
                            : "bg-warning"
                        }`}>{market.status}</span>
                      </div>
                      <div className="card-footer d-flex justify-content-between">
                        <button className="btn btn-sm btn-primary" onClick={() => handleViewDetails(market)}>
                          View Details
                        </button>
                        <button className="btn btn-sm btn-secondary" onClick={() => handleManageSpaces(market)}>
                          Manage Spaces
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card shadow">
                <div className="card-header bg-dark text-white d-flex justify-content-between">
                  <h4 className="mb-0">
                    {manageMode ? `Manage Spaces - ${selectedMarket.name}` : `Spaces in ${selectedMarket.name}`}
                  </h4>
                  <button className="btn btn-outline-light btn-sm" onClick={() => {
                    setViewMode(false);
                    setManageMode(false);
                    setSelectedMarket(null);
                  }}>
                    <i className="bi bi-arrow-left me-1"></i> Back to Markets
                  </button>
                </div>
                <div className="card-body">
                  {marketSpaces.length === 0 ? (
                    <div className="alert alert-info">No spaces found.</div>
                  ) : (
                    <div className="row">
                      {marketSpaces.map((space) => (
                        <div key={space.id} className="col-md-4 mb-3">
                          <div className="card h-100">
                            <div className="card-body">
                              <strong>{space.name}</strong>
                              <p>Number: {space.number}</p>
                              <p>Type: {space.type}</p>
                              <p>Price: {space.price}</p>
                              <p>Status: {space.available ? "Available" : "Occupied"}</p>
                              {manageMode && (
                                <button
                                  className="btn btn-sm btn-danger"
                                  onClick={() => handleDeleteSpace(space.id)}
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {manageMode && (
                    <>
                      <h5 className="mt-4">Add New Space</h5>
                      <div className="row">
                        <div className="col-md-6">
                          <input className="form-control mb-2" name="name" placeholder="Name" value={newSpace.name} onChange={handleSpaceChange} />
                          <input className="form-control mb-2" name="number" placeholder="Number" value={newSpace.number} onChange={handleSpaceChange} />
                          <input className="form-control mb-2" name="type" placeholder="Type" value={newSpace.type} onChange={handleSpaceChange} />
                          <input type="number" className="form-control mb-2" name="price" placeholder="Price" value={newSpace.price} onChange={handleSpaceChange} />
                          <input type="file" className="form-control mb-2" accept="image/*" onChange={handleSpaceChange} />
                          <button className="btn btn-success" onClick={handleAddSpace}>Add Space</button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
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
