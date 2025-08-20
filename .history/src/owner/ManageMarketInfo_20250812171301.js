import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_BASE_URL = "http://localhost:8080/api/markets";
const API_SPACE_URL = "http://localhost:8080/api/market-spaces";
const API_FLOOR_URL = "http://localhost:8080/floors";

const OwnerMarketManagement = () => {
  const [markets, setMarkets] = useState([]);

  // Selected market IDs for each mode
  const [viewSpacesMarketId, setViewSpacesMarketId] = useState(null);
  const [manageSpacesMarketId, setManageSpacesMarketId] = useState(null);
  const [manageFloorsMarketId, setManageFloorsMarketId] = useState(null);

  // Data containers by marketId or floorId
  const [marketSpaces, setMarketSpaces] = useState({});
  const [floors, setFloors] = useState({});

  // Editing states for spaces
  const [editingSpaces, setEditingSpaces] = useState({});

  // New floor data
  const [newFloor, setNewFloor] = useState({ name: "", description: "" });

  // New market space data (note: image is File, not Base64)
  const [newSpace, setNewSpace] = useState({
    title: "",
    totalSpaces: "",
    type: "",
    price: "",
    floorId: null,
    imageFile: null,
  });

  // Alert message state
  const [message, setMessage] = useState({ text: "", type: "" }); // type: success, error, warn

  // Helper to show message, auto-clear after 4 seconds
  const showMessage = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 4000);
  };

  // Load all markets on mount
  useEffect(() => {
    fetchMarkets();
  }, [fetchMarkets]);

  const fetchMarkets = async () => {
    try {
      const response = await axios.get(API_BASE_URL);
      setMarkets(response.data);
    } catch (error) {
      showMessage("Failed to fetch markets", "error");
    }
  };

  // Load market spaces by marketId
  const fetchMarketSpaces = async (marketId) => {
    try {
      const response = await axios.get(`${API_SPACE_URL}/by-market/${marketId}`);
      setMarketSpaces((prev) => ({ ...prev, [marketId]: response.data }));
    } catch (err) {
      showMessage("Failed to load spaces", "error");
    }
  };

  // Load floors by marketId
  const fetchFloors = async (marketId) => {
    try {
      const response = await axios.get(`${API_FLOOR_URL}/market/${marketId}`);
      setFloors((prev) => ({ ...prev, [marketId]: response.data }));
    } catch (error) {
      showMessage("Failed to fetch floors", "error");
    }
  };

  // Handle new floor form input
  const handleFloorChange = (e) => {
    const { name, value } = e.target;
    setNewFloor((prev) => ({ ...prev, [name]: value }));
  };

  // Add new floor via POST JSON
  const handleAddFloor = async (marketId) => {
    if (!newFloor.name.trim()) {
      showMessage("Floor name is required", "warn");
      return;
    }
    try {
      await axios.post(`${API_FLOOR_URL}/market/${marketId}`, newFloor);
      showMessage("Floor added", "success");
      setNewFloor({ name: "", description: "" });
      fetchFloors(marketId);
    } catch (error) {
      showMessage("Error adding floor", "error");
    }
  };

  // Handle new space form inputs (including file upload)
  const handleSpaceChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      setNewSpace((prev) => ({ ...prev, imageFile: files[0] || null }));
    } else if (name === "floorId") {
      setNewSpace((prev) => ({ ...prev, floorId: value ? Number(value) : null }));
    } else {
      setNewSpace((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Add new market space (multipart/form-data with file upload)
  const handleAddSpace = async (marketId) => {
    const { title, totalSpaces, type, price, floorId, imageFile } = newSpace;

    if (!title.trim() || !totalSpaces || !type.trim() || !price) {
      showMessage("Please fill all required fields", "warn");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("totalSpaces", totalSpaces);
    formData.append("type", type);
    formData.append("price", price);
    if (floorId) formData.append("floorId", floorId);
    if (imageFile) formData.append("image", imageFile);

    try {
      await axios.post(`${API_SPACE_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      showMessage("Market space added!", "success");
      setNewSpace({ title: "", totalSpaces: "", type: "", price: "", floorId: null, imageFile: null });
      fetchMarketSpaces(marketId);
    } catch (err) {
      showMessage("Error adding space", "error");
    }
  };

  // Enable editing for a space
  const handleEditClick = (spaceId) => {
    setEditingSpaces((prev) => ({ ...prev, [spaceId]: true }));
  };

  // Handle edit field change for spaces
  const handleEditSpaceField = (marketId, spaceId, field, value) => {
    if (!editingSpaces[spaceId]) return;
    const updatedList = marketSpaces[marketId].map((space) =>
      space.id === spaceId ? { ...space, [field]: value } : space
    );
    setMarketSpaces((prev) => ({ ...prev, [marketId]: updatedList }));
  };

  // Update space after editing
  const handleUpdateSpace = async (spaceId, updatedSpace, marketId) => {
    try {
      const payload = {
        title: updatedSpace.title,
        totalSpaces: Number(updatedSpace.totalSpaces),
        type: updatedSpace.type,
        price: Number(updatedSpace.price),
        floor: updatedSpace.floor || null,
        image: null, // skipping image update here
      };
      await axios.put(`${API_SPACE_URL}/${spaceId}`, payload);
      showMessage("Space updated", "success");
      setEditingSpaces((prev) => ({ ...prev, [spaceId]: false }));
      fetchMarketSpaces(marketId);
    } catch (err) {
      showMessage("Error updating space", "error");
    }
  };

  // Delete a space
  const handleDeleteSpace = async (spaceId, marketId) => {
    if (!window.confirm("Are you sure you want to delete this space?")) return;
    try {
      await axios.delete(`${API_SPACE_URL}/${spaceId}`);
      showMessage("Space deleted", "success");
      fetchMarketSpaces(marketId);
    } catch (err) {
      showMessage("Error deleting space", "error");
    }
  };

  // Render single market card with buttons to view/manage
  const renderMarketCard = (market) => (
    <div key={market.id} className="col-md-6 col-lg-4 mb-4">
      <div
        className="card h-100 shadow border-0 rounded-4"
        style={{ transition: "transform 0.3s", cursor: "pointer" }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.03)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        <div className="card-img-top p-3 text-center">
          {market.image ? (
            <img
              src={market.image ? `data:image/jpeg;base64,${market.image}` : undefined}
              alt={market.name}
              className="img-fluid rounded-3"
              style={{ height: "180px", objectFit: "cover", width: "100%" }}
            />
          ) : (
            <div
              className="bg-secondary text-white d-flex align-items-center justify-content-center rounded-3"
              style={{ height: "180px" }}
            >
              No Image
            </div>
          )}
        </div>
        <div className="card-body">
          <h5 className="card-title text-truncate">{market.name}</h5>
          <p className="text-muted mb-1">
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
        <div className="card-footer d-flex justify-content-between bg-white">
          <button
            className="btn btn-sm btn-primary"
            onClick={() => {
              setViewSpacesMarketId(market.id);
              fetchMarketSpaces(market.id);
              setManageSpacesMarketId(null);
              setManageFloorsMarketId(null);
            }}
          >
            View Spaces
          </button>
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => {
              setManageSpacesMarketId(market.id);
              fetchMarketSpaces(market.id);
              fetchFloors(market.id);
              setViewSpacesMarketId(null);
              setManageFloorsMarketId(null);
            }}
          >
            Manage Spaces
          </button>
          <button
            className="btn btn-sm btn-info"
            onClick={() => {
              setManageFloorsMarketId(market.id);
              fetchFloors(market.id);
              setManageSpacesMarketId(null);
              setViewSpacesMarketId(null);
            }}
          >
            Manage Floors
          </button>
        </div>
      </div>
    </div>
  );

  // Alert div styles mapping
  const alertClass = {
    success: "alert alert-success",
    error: "alert alert-danger",
    warn: "alert alert-warning",
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 p-3 bg-light">
          <div className="container-fluid">
            {/* Alert message */}
            {message.text && (
              <div
                className={`${alertClass[message.type]} alert-dismissible fade show`}
                role="alert"
              >
                {message.text}
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setMessage({ text: "", type: "" })}
                ></button>
              </div>
            )}

            {/* Show markets list when no other view */}
            {!manageSpacesMarketId && !viewSpacesMarketId && !manageFloorsMarketId && (
              <div className="row">{markets.map(renderMarketCard)}</div>
            )}

            {/* Manage Market Spaces */}
            {manageSpacesMarketId && (
              <div className="card shadow rounded-4">
                <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                  <h4 className="mb-0">Add New Space</h4>
                  <button
                    className="btn btn-outline-light btn-sm"
                    onClick={() => setManageSpacesMarketId(null)}
                  >
                    <i className="bi bi-arrow-left me-1"></i> Back to Markets
                  </button>
                </div>
                <div className="card-body">
                  <div className="row gy-2">
                    <div className="col-md-4">
                      <input
                        className="form-control"
                        name="title"
                        placeholder="Title"
                        value={newSpace.title}
                        onChange={handleSpaceChange}
                      />
                    </div>
                    <div className="col-md-2">
                      <input
                        type="number"
                        className="form-control"
                        name="totalSpaces"
                        placeholder="Total Spaces"
                        value={newSpace.totalSpaces}
                        onChange={handleSpaceChange}
                      />
                    </div>
                    <div className="col-md-2">
                      <input
                        className="form-control"
                        name="type"
                        placeholder="Type"
                        value={newSpace.type}
                        onChange={handleSpaceChange}
                      />
                    </div>
                    <div className="col-md-2">
                      <input
                        type="number"
                        className="form-control"
                        name="price"
                        placeholder="Price"
                        value={newSpace.price}
                        onChange={handleSpaceChange}
                      />
                    </div>
                    <div className="col-md-2">
                      <select
                        className="form-select"
                        name="floorId"
                        value={newSpace.floorId || ""}
                        onChange={handleSpaceChange}
                      >
                        <option value="">Select Floor (optional)</option>
                        {(floors[manageSpacesMarketId] || []).map((floor) => (
                          <option key={floor.id} value={floor.id}>
                            {floor.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6 mt-2">
                      <input
                        type="file"
                        className="form-control"
                        accept="image/*"
                        onChange={handleSpaceChange}
                      />
                    </div>
                    <div className="col-md-6 mt-2">
                      <button
                        className="btn btn-success w-100"
                        onClick={() => handleAddSpace(manageSpacesMarketId)}
                      >
                        Add Space
                      </button>
                    </div>
                  </div>

                  <hr />

                  <h5>Existing Spaces</h5>
                  <div className="row">
                    {(marketSpaces[manageSpacesMarketId] || []).map((space) => (
                      <div key={space.id} className="col-md-6 mb-3">
                        <div className="card shadow-sm rounded-3">
                          <div className="card-body">
                            <input
                              className="form-control mb-1"
                              value={space.title}
                              disabled={!editingSpaces[space.id]}
                              onChange={(e) =>
                                handleEditSpaceField(manageSpacesMarketId, space.id, "title", e.target.value)
                              }
                            />
                            <input
                              type="number"
                              className="form-control mb-1"
                              value={space.totalSpaces}
                              disabled={!editingSpaces[space.id]}
                              onChange={(e) =>
                                handleEditSpaceField(manageSpacesMarketId, space.id, "totalSpaces", e.target.value)
                              }
                            />
                            <input
                              className="form-control mb-1"
                              value={space.type}
                              disabled={!editingSpaces[space.id]}
                              onChange={(e) =>
                                handleEditSpaceField(manageSpacesMarketId, space.id, "type", e.target.value)
                              }
                            />
                            <input
                              type="number"
                              className="form-control mb-1"
                              value={space.price}
                              disabled={!editingSpaces[space.id]}
                              onChange={(e) =>
                                handleEditSpaceField(manageSpacesMarketId, space.id, "price", e.target.value)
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
                                    handleUpdateSpace(space.id, space, manageSpacesMarketId)
                                  }
                                >
                                  Update
                                </button>
                              )}
                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDeleteSpace(space.id, manageSpacesMarketId)}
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

            {/* View Market Spaces (read-only) */}
            {viewSpacesMarketId && (
              <div className="card shadow rounded-4">
                <div className="card-header bg-info text-white d-flex justify-content-between align-items-center">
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
                        <div className="card shadow-sm rounded-3">
                          <div className="card-body">
                            <h5>{space.title}</h5>
                            <p>Type: {space.type}</p>
                            <p>Total Spaces: {space.totalSpaces}</p>
                            <p>Price: {space.price}</p>
                            {space.image && (
                              <img
                                alt="space"
                                style={{ maxWidth: "100%", height: "200px" }}
                                src={space.image ? `data:image/jpeg;base64,${space.image}` : undefined}

                              />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Manage Floors */}
            {manageFloorsMarketId && (
              <div className="card shadow rounded-4">
                <div className="card-header bg-secondary text-white d-flex justify-content-between align-items-center">
                  <h4 className="mb-0">Manage Floors</h4>
                  <button
                    className="btn btn-outline-light btn-sm"
                    onClick={() => setManageFloorsMarketId(null)}
                  >
                    <i className="bi bi-arrow-left me-1"></i> Back to Markets
                  </button>
                </div>
                <div className="card-body">
                  <div className="mb-3 row g-2">
                    <div className="col-md-4">
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        placeholder="Floor Name"
                        value={newFloor.name}
                        onChange={handleFloorChange}
                      />
                    </div>
                    <div className="col-md-6">
                      <input
                        type="text"
                        name="description"
                        className="form-control"
                        placeholder="Description (optional)"
                        value={newFloor.description}
                        onChange={handleFloorChange}
                      />
                    </div>
                    <div className="col-md-2">
                      <button
                        className="btn btn-success w-100"
                        onClick={() => handleAddFloor(manageFloorsMarketId)}
                      >
                        Add Floor
                      </button>
                    </div>
                  </div>
                  <hr />
                  <h5>Existing Floors</h5>
                  <ul className="list-group">
                    {(floors[manageFloorsMarketId] || []).map((floor) => (
                      <li key={floor.id} className="list-group-item">
                        <strong>{floor.name}</strong> - {floor.description || "No description"}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default OwnerMarketManagement;
