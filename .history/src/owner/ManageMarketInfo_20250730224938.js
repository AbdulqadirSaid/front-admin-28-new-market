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
  const [loading, setLoading] = useState(false);

  const [viewSpacesMarketId, setViewSpacesMarketId] = useState(null);
  const [manageSpacesMarketId, setManageSpacesMarketId] = useState(null);

  // { marketId: [spaces] }
  const [marketSpaces, setMarketSpaces] = useState({});

  // { spaceId: boolean }
  const [editingSpaces, setEditingSpaces] = useState({});

  // Store editable space data by spaceId to handle controlled inputs including images
  // Example: { spaceId: { name, totalSpaces, type, price, images } }
  const [editableSpacesData, setEditableSpacesData] = useState({});

  // New space form state
  const [newSpace, setNewSpace] = useState({
    name: "",
    totalSpaces: "",
    type: "",
    price: "",
    available: true,
    images: "",
  });

  // Fetch markets on mount
  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    setLoading(true);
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

      // Reset editing data when loading spaces
      const initEditableData = {};
      response.data.forEach((space) => {
        initEditableData[space.id] = { ...space }; // copy all fields
      });
      setEditableSpacesData(initEditableData);

      // Reset editing flags for all spaces of this market
      setEditingSpaces({});
    } catch (err) {
      toast.error("Failed to load spaces");
    }
  };

  // Handle new space form changes (including image)
  const handleSpaceChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file" && files.length > 0) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Save Base64 without prefix (data:image/...)
        setNewSpace((prev) => ({
          ...prev,
          images: reader.result.split(",")[1],
        }));
      };
      reader.readAsDataURL(files[0]);
    } else {
      setNewSpace((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleAddSpace = async (marketId) => {
    try {
      const payload = {
        ...newSpace,
        price: Number(newSpace.price),
        totalSpaces: newSpace.totalSpaces,
        available: true,
        market: { id: marketId },
      };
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
      fetchMarketSpaces(marketId);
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

  // Enable editing mode for a space
  const handleEditClick = (spaceId) => {
    setEditingSpaces((prev) => ({ ...prev, [spaceId]: true }));
  };

  // Cancel editing for a space
  const handleCancelEdit = (spaceId) => {
    setEditingSpaces((prev) => {
      const copy = { ...prev };
      delete copy[spaceId];
      return copy;
    });

    // Reset editable data for that space to original
    Object.entries(marketSpaces).forEach(([marketId, spaces]) => {
      const originalSpace = spaces.find((s) => s.id === spaceId);
      if (originalSpace) {
        setEditableSpacesData((prev) => ({
          ...prev,
          [spaceId]: { ...originalSpace },
        }));
      }
    });
  };

  // Update editable space data field on input change (including file upload)
  const handleEditSpaceField = (spaceId, field, value) => {
    setEditableSpacesData((prev) => ({
      ...prev,
      [spaceId]: {
        ...prev[spaceId],
        [field]: value,
      },
    }));
  };

  // Handle image file input change during edit
  const handleEditImageChange = (spaceId, e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result.split(",")[1];
        handleEditSpaceField(spaceId, "images", base64String);
      };
      reader.readAsDataURL(files[0]);
    }
  };

  // Save updated space data to backend
  const handleUpdateSpace = async (spaceId, marketId) => {
    try {
      const updatedSpace = editableSpacesData[spaceId];
      if (!updatedSpace) {
        toast.error("No updated data found");
        return;
      }
      // Convert price to number if string
      updatedSpace.price = Number(updatedSpace.price);

      await axios.put(`${API_SPACE_URL}/${spaceId}`, updatedSpace);
      toast.success("Space updated");
      setEditingSpaces((prev) => ({ ...prev, [spaceId]: false }));
      fetchMarketSpaces(marketId);
    } catch (err) {
      toast.error("Error updating space");
    }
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
            {/* Loading spinner */}
            {loading && (
              <div className="text-center mt-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            )}

            {/* Market cards */}
            {!loading && !manageSpacesMarketId && !viewSpacesMarketId && (
              <div className="row">{markets.map(renderMarketCard)}</div>
            )}

            {/* Add new space form */}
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
                        placeholder="Total Spaces"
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
                      {newSpace.images && (
                        <img
                          src={`data:image/jpeg;base64,${newSpace.images}`}
                          alt="Preview"
                          className="mb-3"
                          style={{ maxHeight: "150px" }}
                        />
                      )}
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

            {/* View and edit spaces */}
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
                    {(marketSpaces[viewSpacesMarketId] || []).map((space) => {
                      const isEditing = editingSpaces[space.id];
                      const editableData = editableSpacesData[space.id] || {};

                      return (
                        <div key={space.id} className="col-md-6 mb-3">
                          <div className="card">
                            <div className="card-body">
                              {/* Image preview and edit */}
                              {isEditing ? (
                                <>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                      handleEditImageChange(space.id, e)
                                    }
                                    className="form-control mb-2"
                                  />
                                  {editableData.images && (
                                    <img
                                      src={`data:image/jpeg;base64,${editableData.images}`}
                                      alt="Preview"
                                      className="mb-2"
                                      style={{ maxHeight: "120px" }}
                                    />
                                  )}
                                </>
                              ) : (
                                <>
                                  {space.images ? (
                                    <img
                                      src={`data:image/jpeg;base64,${space.images}`}
                                      alt={space.name}
                                      className="mb-2 img-fluid rounded"
                                      style={{ maxHeight: "120px" }}
                                    />
                                  ) : (
                                    <div className="bg-secondary text-white p-3 mb-2 rounded">
                                      No Image
                                    </div>
                                  )}
                                </>
                              )}

                              {/* Editable fields */}
                              <input
                                className="form-control mb-1"
                                value={
                                  isEditing
                                    ? editableData.name || ""
                                    : space.name
                                }
                                disabled={!isEditing}
                                onChange={(e) =>
                                  handleEditSpaceField(
                                    space.id,
                                    "name",
                                    e.target.value
                                  )
                                }
                              />
                              <input
                                className="form-control mb-1"
                                value={
                                  isEditing
                                    ? editableData.totalSpaces || ""
                                    : space.totalSpaces
                                }
                                disabled={!isEditing}
                                onChange={(e) =>
                                  handleEditSpaceField(
                                    space.id,
                                    "totalSpaces",
                                    e.target.value
                                  )
                                }
                              />
                              <input
                                className="form-control mb-1"
                                value={
                                  isEditing
                                    ? editableData.type || ""
                                    : space.type
                                }
                                disabled={!isEditing}
                                onChange={(e) =>
                                  handleEditSpaceField(
                                    space.id,
                                    "type",
                                    e.target.value
                                  )
                                }
                              />
                              <input
                                className="form-control mb-1"
                                type="number"
                                value={
                                  isEditing
                                    ? editableData.price || 0
                                    : space.price
                                }
                                disabled={!isEditing}
                                onChange={(e) =>
                                  handleEditSpaceField(
                                    space.id,
                                    "price",
                                    e.target.value
                                  )
                                }
                              />

                              <div className="d-flex justify-content-between mt-2">
                                {!isEditing ? (
                                  <button
                                    className="btn btn-sm btn-warning"
                                    onClick={() => handleEditClick(space.id)}
                                  >
                                    Edit
                                  </button>
                                ) : (
                                  <>
                                    <button
                                      className="btn btn-sm btn-primary"
                                      onClick={() =>
                                        handleUpdateSpace(
                                          space.id,
                                          viewSpacesMarketId
                                        )
                                      }
                                    >
                                      Update
                                    </button>
                                    <button
                                      className="btn btn-sm btn-secondary"
                                      onClick={() => handleCancelEdit(space.id)}
                                    >
                                      Cancel
                                    </button>
                                  </>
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
                      );
                    })}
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
