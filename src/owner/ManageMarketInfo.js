import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import "../App.css";

const API_BASE_URL = "http://localhost:8080/api/markets";
const API_SPACE_URL = "http://localhost:8080/api/market-spaces";
const API_FLOOR_URL = "http://localhost:8080/floors";

const OwnerMarketManagement = () => {
  const [markets, setMarkets] = useState([]);
  const [viewSpacesMarketId, setViewSpacesMarketId] = useState(null);
  const [manageSpacesMarketId, setManageSpacesMarketId] = useState(null);
  const [manageFloorsMarketId, setManageFloorsMarketId] = useState(null);
  const [marketSpaces, setMarketSpaces] = useState({});
  const [floors, setFloors] = useState({});
  const [editingSpaces, setEditingSpaces] = useState({});
  const [newFloor, setNewFloor] = useState({ name: "", description: "" });
  const [newSpace, setNewSpace] = useState({
    title: "",
    totalSpaces: "",
    type: "",
    price: "",
    floorId: null,
    imageFile: null,
  });
  // State to hold the temporary file and its preview URL during editing
  const [editingImageFiles, setEditingImageFiles] = useState({});
  const [editingImagePreviews, setEditingImagePreviews] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });

  const showMessage = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 4000);
  };

  useEffect(() => {
    fetchMarkets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMarkets = async () => {
    try {
      const response = await axios.get(API_BASE_URL);
      setMarkets(response.data);
    } catch (error) {
      showMessage("Failed to fetch markets", "error");
    }
  };

  const fetchMarketSpaces = async (marketId) => {
    try {
      const response = await axios.get(
        `${API_SPACE_URL}/by-market/${marketId}`
      );
      setMarketSpaces((prev) => ({ ...prev, [marketId]: response.data }));
    } catch (err) {
      showMessage("Failed to load spaces", "error");
    }
  };

  const fetchFloors = async (marketId) => {
    try {
      const response = await axios.get(`${API_FLOOR_URL}/market/${marketId}`);
      setFloors((prev) => ({ ...prev, [marketId]: response.data }));
    } catch (error) {
      showMessage("Failed to fetch floors", "error");
    }
  };

  const handleFloorChange = (e) => {
    const { name, value } = e.target;
    setNewFloor((prev) => ({ ...prev, [name]: value }));
  };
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

  const handleSpaceChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      setNewSpace((prev) => ({ ...prev, imageFile: files[0] || null }));
    } else if (name === "floorId") {
      setNewSpace((prev) => ({
        ...prev,
        floorId: value ? Number(value) : null,
      }));
    } else {
      setNewSpace((prev) => ({ ...prev, [name]: value }));
    }
  };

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
      setNewSpace({
        title: "",
        totalSpaces: "",
        type: "",
        price: "",
        floorId: null,
        imageFile: null,
      });
      fetchMarketSpaces(marketId);
    } catch (err) {
      showMessage("Error adding space", "error");
    }
  };

  const handleEditClick = (spaceId, space) => {
    setEditingSpaces((prev) => ({ ...prev, [spaceId]: true }));
    // Clear any previous image preview and file
    setEditingImageFiles((prev) => ({ ...prev, [spaceId]: null }));
    setEditingImagePreviews((prev) => ({ ...prev, [spaceId]: null }));
  };

  const handleEditSpaceField = (marketId, spaceId, field, value) => {
    if (!editingSpaces[spaceId]) return;
    const updatedList = marketSpaces[marketId].map((space) =>
      space.id === spaceId ? { ...space, [field]: value } : space
    );
    setMarketSpaces((prev) => ({ ...prev, [marketId]: updatedList }));
  };

  const handleEditImageFile = (spaceId, file) => {
    setEditingImageFiles((prev) => ({ ...prev, [spaceId]: file }));
    if (file) {
      // Create a URL for the selected file to display it immediately
      const url = URL.createObjectURL(file);
      setEditingImagePreviews((prev) => ({ ...prev, [spaceId]: url }));
    } else {
      setEditingImagePreviews((prev) => ({ ...prev, [spaceId]: null }));
    }
  };

  const handleUpdateSpace = async (spaceId, updatedSpace, marketId) => {
    try {
      const formData = new FormData();
      formData.append("title", updatedSpace.title);
      formData.append("totalSpaces", Number(updatedSpace.totalSpaces));
      formData.append("type", updatedSpace.type);
      formData.append("price", Number(updatedSpace.price));

      if (editingImageFiles[spaceId]) {
        formData.append("image", editingImageFiles[spaceId]);
      }

      await axios.put(`${API_SPACE_URL}/${spaceId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      showMessage("Space updated", "success");
      setEditingSpaces((prev) => ({ ...prev, [spaceId]: false }));
      // Clean up temporary URL and file state after successful update
      if (editingImagePreviews[spaceId]) {
        URL.revokeObjectURL(editingImagePreviews[spaceId]);
      }
      setEditingImageFiles((prev) => {
        const newFiles = { ...prev };
        delete newFiles[spaceId];
        return newFiles;
      });
      setEditingImagePreviews((prev) => {
        const newPreviews = { ...prev };
        delete newPreviews[spaceId];
        return newPreviews;
      });
      fetchMarketSpaces(marketId);
    } catch (err) {
      showMessage("Error updating space", "error");
    }
  };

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

  const getBookedSpaces = (bookings) => {
    const bookedSpacesWithStatus = new Map();
    if (bookings) {
      bookings.forEach((booking) => {
        if (booking.space_number !== null) {
          if (booking.status !== "CANCELLED") {
            bookedSpacesWithStatus.set(booking.space_number, booking.status);
          }
        }
      });
    }
    return bookedSpacesWithStatus;
  };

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
              src={
                market.image
                  ? `data:image/jpeg;base64,${market.image}`
                  : undefined
              }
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

  const renderSpaceCards = (marketId, spaces, readOnly = false) => {
    if (!spaces || spaces.length === 0) {
      return (
        <div className="alert alert-info">No spaces found for this market.</div>
      );
    }

    const groupedSpaces = spaces.reduce((acc, space) => {
      const floorName = space.floor?.name || "General Spaces";
      if (!acc[floorName]) {
        acc[floorName] = [];
      }
      acc[floorName].push(space);
      return acc;
    }, {});

    return (
      <div className="row">
        {Object.entries(groupedSpaces).map(([floorName, spacesOnFloor]) => (
          <div key={floorName} className="col-12 mb-4">
            <div className="card shadow-sm rounded-4">
              <div className="card-header bg-light">
                <h5 className="mb-0">
                  <i className="bi bi-building"></i> {floorName}
                </h5>
              </div>
              <div className="card-body">
                <div className="row">
                  {spacesOnFloor.map((space) => {
                    const bookedSpacesWithStatus = getBookedSpaces(
                      space.bookings
                    );
                    const imageSource =
                      editingImagePreviews[space.id] ||
                      (space.image
                        ? `data:image/jpeg;base64,${space.image}`
                        : null);

                    return (
                      <div key={space.id} className="col-md-6 mb-3">
                        <div className="card h-100 shadow-sm rounded-3">
                          <div className="card-body">
                            {readOnly ? (
                              <>
                                <h6 className="card-title">{space.title}</h6>
                                <p className="card-text text-muted mb-2">
                                  Type: {space.type} | Price: ${space.price}
                                </p>
                              </>
                            ) : (
                              <>
                                <input
                                  className="form-control mb-1"
                                  value={space.title}
                                  disabled={!editingSpaces[space.id]}
                                  onChange={(e) =>
                                    handleEditSpaceField(
                                      marketId,
                                      space.id,
                                      "title",
                                      e.target.value
                                    )
                                  }
                                />
                                <input
                                  type="number"
                                  className="form-control mb-1"
                                  value={space.totalSpaces}
                                  disabled={!editingSpaces[space.id]}
                                  onChange={(e) =>
                                    handleEditSpaceField(
                                      marketId,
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
                                      marketId,
                                      space.id,
                                      "type",
                                      e.target.value
                                    )
                                  }
                                />
                                <input
                                  type="number"
                                  className="form-control mb-1"
                                  value={space.price}
                                  disabled={!editingSpaces[space.id]}
                                  onChange={(e) =>
                                    handleEditSpaceField(
                                      marketId,
                                      space.id,
                                      "price",
                                      e.target.value
                                    )
                                  }
                                />
                                {editingSpaces[space.id] && (
                                  <div className="mt-2">
                                    <label className="form-label">
                                      Update Image
                                    </label>
                                    <input
                                      type="file"
                                      className="form-control"
                                      accept="image/*"
                                      onChange={(e) =>
                                        handleEditImageFile(
                                          space.id,
                                          e.target.files[0]
                                        )
                                      }
                                    />
                                  </div>
                                )}
                              </>
                            )}

                            {imageSource && (
                              <img
                                src={imageSource}
                                alt={space.title}
                                className="img-fluid rounded my-3"
                                style={{
                                  maxHeight: "150px",
                                  objectFit: "cover",
                                  width: "100%",
                                }}
                              />
                            )}

                            <h6 className="mt-3">
                              Spaces ({space.totalSpaces} total)
                            </h6>
                            <div className="d-flex flex-wrap gap-2">
                              {[...Array(space.totalSpaces)].map((_, index) => {
                                const displayIndex = index + 1;
                                const bookingStatus =
                                  bookedSpacesWithStatus.get(displayIndex);
                                let backgroundColor = "#0d6efd";
                                if (bookingStatus === "PENDING") {
                                  backgroundColor = "grey";
                                } else if (bookingStatus === "APPROVED") {
                                  backgroundColor = "green";
                                }
                                return (
                                  <div
                                    key={`${space.id}-${displayIndex}`}
                                    className="d-flex align-items-center justify-content-center text-white rounded"
                                    style={{
                                      width: "40px",
                                      height: "40px",
                                      backgroundColor: backgroundColor,
                                    }}
                                  >
                                    {displayIndex}
                                  </div>
                                );
                              })}
                            </div>
                            {!readOnly && (
                              <div className="d-flex justify-content-between mt-3">
                                {!editingSpaces[space.id] ? (
                                  <button
                                    className="btn btn-sm btn-warning"
                                    onClick={() =>
                                      handleEditClick(space.id, space)
                                    }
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
                                        marketId
                                      )
                                    }
                                  >
                                    Update
                                  </button>
                                )}
                                <button
                                  className="btn btn-sm btn-danger"
                                  onClick={() =>
                                    handleDeleteSpace(space.id, marketId)
                                  }
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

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
            {message.text && (
              <div
                className={`${
                  alertClass[message.type]
                } alert-dismissible fade show`}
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

            {!manageSpacesMarketId &&
              !viewSpacesMarketId &&
              !manageFloorsMarketId && (
                <div className="row">{markets.map(renderMarketCard)}</div>
              )}

            {manageSpacesMarketId && (
              <div className="card shadow rounded-4">
                <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                  <h4 className="mb-0">Manage Spaces</h4>
                  <button
                    className="btn btn-outline-light btn-sm"
                    onClick={() => setManageSpacesMarketId(null)}
                  >
                    <i className="bi bi-arrow-left me-1"></i> Back to Markets
                  </button>
                </div>
                <div className="card-body">
                  <div className="card p-3 mb-4">
                    <h5>Add New Space</h5>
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
                  </div>
                  <hr />
                  <h5>Existing Spaces</h5>
                  {renderSpaceCards(
                    manageSpacesMarketId,
                    marketSpaces[manageSpacesMarketId],
                    false
                  )}
                </div>
              </div>
            )}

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
                  <div className="mb-4">
                    <h5>Color Legend:</h5>
                    <div className="d-flex align-items-center gap-3">
                      <span
                        style={{
                          width: "20px",
                          height: "20px",
                          backgroundColor: "#0d6efd",
                          display: "inline-block",
                        }}
                      ></span>
                      <span>Available</span>
                      <span
                        style={{
                          width: "20px",
                          height: "20px",
                          backgroundColor: "grey",
                          display: "inline-block",
                        }}
                      ></span>
                      <span>Pending</span>
                      <span
                        style={{
                          width: "20px",
                          height: "20px",
                          backgroundColor: "green",
                          display: "inline-block",
                        }}
                      ></span>
                      <span>Booked</span>
                    </div>
                  </div>
                  {renderSpaceCards(
                    viewSpacesMarketId,
                    marketSpaces[viewSpacesMarketId],
                    true
                  )}
                </div>
              </div>
            )}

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
                  ''
                  <hr />
                  <h5>Existing Floors</h5>
                  <ul className="list-group">
                    {(floors[manageFloorsMarketId] || []).map((floor) => (
                      <li key={floor.id} className="list-group-item">
                        <strong>{floor.name}</strong> -{" "}
                        {floor.description || "No description"}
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
