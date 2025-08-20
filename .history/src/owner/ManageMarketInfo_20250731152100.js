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
  const [viewSpacesMarketId, setViewSpacesMarketId] = useState(null);
  const [manageSpacesMarketId, setManageSpacesMarketId] = useState(null);
  const [marketSpaces, setMarketSpaces] = useState({});
  const [editingSpaces, setEditingSpaces] = useState({});
  const [newSpace, setNewSpace] = useState({
    name: "",
    totalSpaces: "",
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
      const response = await axios.get(
        `${API_SPACE_URL}/by-market/${marketId}`
      );
      setMarketSpaces((prev) => ({ ...prev, [marketId]: response.data }));
    } catch (err) {
      toast.error("Failed to load spaces");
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
      const payload = { ...newSpace, market: { id: marketId } };
      await axios.post(API_SPACE_URL, payload);
      toast.success("Market space added!");
      setNewSpace({
        name: "",
        totalSpaces: "",
        type: "",
        price: "",
        available: true,
        images: "",
      });
    } catch (err) {
      toast.error("Error adding space");
    }
  };

  const handleDeleteSpace = async (spaceId, marketId) => {
    try {
      await axios.delete(`${API_SPACE_URL}/${spaceId}`);
      toast.success("Space deleted");
      fetchMarketSpaces(marketId);
    } catch (err) {
      toast.error("Error deleting space");
    }
  };

  const handleEditClick = (spaceId) => {
    setEditingSpaces((prev) => ({ ...prev, [spaceId]: true }));
  };

  const handleUpdateSpace = async (spaceId, updatedSpace, marketId) => {
    try {
      await axios.put(`${API_SPACE_URL}/${spaceId}`, updatedSpace);
      toast.success("Space updated");
      setEditingSpaces((prev) => ({ ...prev, [spaceId]: false }));
      fetchMarketSpaces(marketId);
    } catch (err) {
      toast.error("Error updating space");
    }
  };

  const handleEditSpaceField = (marketId, spaceId, field, value) => {
    if (!editingSpaces[spaceId]) return; // Prevent edit if not in edit mode

    const updatedList = marketSpaces[marketId].map((space) =>
      space.id === spaceId ? { ...space, [field]: value } : space
    );
    setMarketSpaces((prev) => ({ ...prev, [marketId]: updatedList }));
  };

  const renderMarketCard = (market) => (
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
          <p>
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
            onClick={() => {
              setViewSpacesMarketId(market.id);
              fetchMarketSpaces(market.id);
            }}
          >
            View Details
          </button>
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => setManageSpacesMarketId(market.id)}
          >
            Manage Spaces
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 p-3 bg-light">
          <div className="container-fluid">
            {!manageSpacesMarketId && !viewSpacesMarketId && (
              <div className="row">{markets.map(renderMarketCard)}</div>
            )}

            {manageSpacesMarketId && (
              <div className="card shadow">
                <div className="card-header bg-dark text-white d-flex justify-content-between">
                  <h4 className="mb-0">Add New Space</h4>
                  <button
                    className="btn btn-outline-light btn-sm"
                    onClick={() => setManageSpacesMarketId(null)}
                  >
                    <i className="bi bi-arrow-left me-1"></i> Back to Markets
                  </button>
                </div>
                <div className="card-body">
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
                        name="totalSpaces"
                        placeholder="totalSpaces"
                        value={newSpace.totalSpaces}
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
                        className="btn btn-success"
                        onClick={() => handleAddSpace(manageSpacesMarketId)}
                      >
                        Add Space
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {viewSpacesMarketId && (
              <div className="card shadow">
                <div className="card-header bg-info text-white d-flex justify-content-between">
                  <h4 className="mb-0">Spaces in Selected Market</h4>
                  <button
                    className="btn btn-outline-light btn-sm"
                    onClick={() => setViewSpacesMarketId(null)}
                  >
                    <i className="bi bi-arrow-left me-1"></i> Back to Markets
                  </button>
                </div>
                <div className="card-body">
                  <div className="row">
                    {(marketSpaces[viewSpacesMarketId] || []).map((space) => (
                      <div key={space.id} className="col-md-6 mb-3">
                        <div className="card">
                          <div className="card-body">
                            <input
                              className="form-control mb-1"
                              value={space.name}
                              disabled={!editingSpaces[space.id]}
                              onChange={(e) =>
                                handleEditSpaceField(
                                  viewSpacesMarketId,
                                  space.id,
                                  "name",
                                  e.target.value
                                )
                              }
                            />
                            <input
                              className="form-control mb-1"
                              value={space.totalSpaces}
                              disabled={!editingSpaces[space.id]}
                              onChange={(e) =>
                                handleEditSpaceField(
                                  viewSpacesMarketId,
                                  space.id,
                                  "totalSpaces",
                                  e.target.value
                                )
                              }
                            />
                            <input
                              className="form-control mb-1"
                              value={space.type}
                              disabled={!editingSpaces[space.id]}
                              onChange={(e) =>
                                handleEditSpaceField(
                                  viewSpacesMarketId,
                                  space.id,
                                  "type",
                                  e.target.value
                                )
                              }
                            />
                            <input
                              className="form-control mb-1"
                              type="number"
                              value={space.price}
                              disabled={!editingSpaces[space.id]}
                              onChange={(e) =>
                                handleEditSpaceField(
                                  viewSpacesMarketId,
                                  space.id,
                                  "price",
                                  e.target.value
                                )
                              }
                            />
                            <div className="d-flex justify-content-between mt-2">
                              {!editingSpaces[space.id] ? (
                                <button
                                  className="btn btn-sm btn-warning"
                                  onClick={() => handleEditClick(space.id)}
                                >
                                  Edit
                                </button>
                              ) : (
                                <button
                                  className="btn btn-sm btn-primary"
                                  onClick={() =>
                                    handleUpdateSpace(
                                      space.id,
                                      space,
                                      viewSpacesMarketId
                                    )
                                  }
                                >
                                  Update
                                </button>
                              )}
                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() =>
                                  handleDeleteSpace(
                                    space.id,
                                    viewSpacesMarketId
                                  )
                                }
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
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
