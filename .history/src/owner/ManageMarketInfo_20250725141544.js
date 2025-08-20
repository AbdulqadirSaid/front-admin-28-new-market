import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";

const ManageMarketInfo = () => {
  const [markets, setMarkets] = useState([]);
  const [openMarketId, setOpenMarketId] = useState(null);
  const [newSpace, setNewSpace] = useState({
    name: "",
    number: "",
    type: "",
    price: "",
    available: true,
    images: "",
  });
  
  // Track which space is being edited: { [spaceId]: { formData } }
  const [editingSpaces, setEditingSpaces] = useState({});

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/markets");
      const enriched = res.data.map((market) => ({
        ...market,
        marketSpaces: market.marketSpaces || [],
      }));
      setMarkets(enriched);
    } catch (err) {
      toast.error("Failed to load markets");
    }
  };

  const toggleCollapse = (marketId) => {
    setOpenMarketId((prev) => (prev === marketId ? null : marketId));
    setEditingSpaces({}); // close any open edits when toggling market
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewSpace((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageUpload = (e, isEdit = false, spaceId = null) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.split(",")[1];
      if (isEdit && spaceId) {
        setEditingSpaces((prev) => ({
          ...prev,
          [spaceId]: {
            ...prev[spaceId],
            images: base64,
          },
        }));
      } else {
        setNewSpace((prev) => ({ ...prev, images: base64 }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSpace = async (marketId) => {
    if (!newSpace.name || !newSpace.price) {
      toast.warning("Please fill all required fields.");
      return;
    }

    try {
      const payload = {
        ...newSpace,
        price: parseFloat(newSpace.price),
        market: { id: marketId },
      };
      await axios.post("http://localhost:8080/api/market-spaces", payload);
      toast.success("Market space added!");
      fetchMarkets();
      setNewSpace({
        name: "",
        number: "",
        type: "",
        price: "",
        available: true,
        images: "",
      });
    } catch (error) {
      toast.error("Failed to add market space");
    }
  };

  // Start editing a market space
  const handleEditClick = (space) => {
    setEditingSpaces((prev) => ({
      ...prev,
      [space.id]: { ...space }, // copy current space data to editing form state
    }));
  };

  // Cancel editing
  const handleCancelEdit = (spaceId) => {
    setEditingSpaces((prev) => {
      const copy = { ...prev };
      delete copy[spaceId];
      return copy;
    });
  };

  // Handle changes in edit form inputs
  const handleEditInputChange = (e, spaceId) => {
    const { name, value, type, checked } = e.target;
    setEditingSpaces((prev) => ({
      ...prev,
      [spaceId]: {
        ...prev[spaceId],
        [name]: type === "checkbox" ? checked : value,
      },
    }));
  };

  // Save edited market space
  const handleSaveEdit = async (spaceId, marketId) => {
    const editedSpace = editingSpaces[spaceId];
    if (!editedSpace.name || !editedSpace.price) {
      toast.warning("Please fill all required fields.");
      return;
    }
    try {
      const payload = {
        ...editedSpace,
        price: parseFloat(editedSpace.price),
        market: { id: marketId },
      };
      await axios.put(`http://localhost:8080/api/market-spaces/${spaceId}`, payload);
      toast.success("Market space updated!");
      fetchMarkets();
      handleCancelEdit(spaceId);
    } catch (error) {
      toast.error("Failed to update market space");
    }
  };

  // Delete a market space
  const handleDelete = async (spaceId) => {
    if (!window.confirm("Are you sure you want to delete this market space?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/market-spaces/${spaceId}`);
      toast.success("Market space deleted!");
      fetchMarkets();
      setEditingSpaces((prev) => {
        const copy = { ...prev };
        delete copy[spaceId];
        return copy;
      });
    } catch (error) {
      toast.error("Failed to delete market space");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 p-4 bg-light">
          <div className="container">
            <h3 className="mb-4">Manage Markets & Market Spaces</h3>
            <table className="table table-bordered table-hover">
              <thead className="table-light">
                <tr>
                  <th>Image</th>
                  <th>Market Name</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Spaces</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {markets.map((market) => (
                  <React.Fragment key={market.id}>
                    <tr>
                      <td>
                        {market.image ? (
                          <img
                            src={`data:image/png;base64,${market.image}`}
                            alt="market"
                            style={{ height: "60px", width: "100px", objectFit: "cover" }}
                          />
                        ) : (
                          "No Image"
                        )}
                      </td>
                      <td>{market.name}</td>
                      <td>{market.location}</td>
                      <td>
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
                      </td>
                      <td>{market.marketSpaces?.length || 0}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => toggleCollapse(market.id)}
                        >
                          {openMarketId === market.id ? "Hide Spaces" : "Manage Spaces"}
                        </button>
                      </td>
                    </tr>

                    {openMarketId === market.id && (
                      <tr>
                        <td colSpan="6">
                          <div className="p-3 border bg-light rounded">
                            <h5>
                              Add Market Space for <strong>{market.name}</strong>
                            </h5>
                            <div className="row g-3 mb-3">
                              <div className="col-md-3">
                                <input
                                  type="text"
                                  name="name"
                                  placeholder="Name"
                                  value={newSpace.name}
                                  className="form-control"
                                  onChange={handleInputChange}
                                />
                              </div>
                              <div className="col-md-2">
                                <input
                                  type="text"
                                  name="number"
                                  placeholder="Number"
                                  value={newSpace.number}
                                  className="form-control"
                                  onChange={handleInputChange}
                                />
                              </div>
                              <div className="col-md-2">
                                <select
                                  name="type"
                                  className="form-select"
                                  value={newSpace.type}
                                  onChange={handleInputChange}
                                >
                                  <option value="">Type</option>
                                  <option value="Retail">Retail</option>
                                  <option value="Wholesale">Wholesale</option>
                                  <option value="Storage">Storage</option>
                                </select>
                              </div>
                              <div className="col-md-2">
                                <input
                                  type="number"
                                  name="price"
                                  placeholder="Price"
                                  className="form-control"
                                  value={newSpace.price}
                                  onChange={handleInputChange}
                                />
                              </div>
                              <div className="col-md-2">
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="form-control"
                                  onChange={handleImageUpload}
                                />
                              </div>
                              <div className="col-md-1">
                                <button
                                  className="btn btn-success w-100"
                                  onClick={() => handleAddSpace(market.id)}
                                >
                                  Add
                                </button>
                              </div>
                            </div>

                            <h6 className="mt-4">Existing Market Spaces:</h6>
                            <div className="row">
                              {(market.marketSpaces || []).map((space) => {
                                const isEditing = editingSpaces.hasOwnProperty(space.id);
                                const editData = editingSpaces[space.id] || {};

                                return (
                                  <div key={space.id} className="col-md-3 mb-3">
                                    <div className="card shadow-sm p-2">
                                      {isEditing ? (
                                        <>
                                          <input
                                            type="text"
                                            name="name"
                                            value={editData.name || ""}
                                            className="form-control mb-1"
                                            onChange={(e) => handleEditInputChange(e, space.id)}
                                          />
                                          <input
                                            type="text"
                                            name="number"
                                            value={editData.number || ""}
                                            className="form-control mb-1"
                                            onChange={(e) => handleEditInputChange(e, space.id)}
                                          />
                                          <select
                                            name="type"
                                            className="form-select mb-1"
                                            value={editData.type || ""}
                                            onChange={(e) => handleEditInputChange(e, space.id)}
                                          >
                                            <option value="">Type</option>
                                            <option value="Retail">Retail</option>
                                            <option value="Wholesale">Wholesale</option>
                                            <option value="Storage">Storage</option>
                                          </select>
                                          <input
                                            type="number"
                                            name="price"
                                            value={editData.price || ""}
                                            className="form-control mb-1"
                                            onChange={(e) => handleEditInputChange(e, space.id)}
                                          />
                                          <input
                                            type="checkbox"
                                            name="available"
                                            checked={editData.available || false}
                                            onChange={(e) => handleEditInputChange(e, space.id)}
                                            className="form-check-input mb-2"
                                            id={`available-${space.id}`}
                                          />
                                          <label htmlFor={`available-${space.id}`} className="form-check-label mb-2">
                                            Available
                                          </label>
                                          <input
                                            type="file"
                                            accept="image/*"
                                            className="form-control mb-2"
                                            onChange={(e) => handleImageUpload(e, true, space.id)}
                                          />
                                          {editData.images && (
                                            <img
                                              src={
                                                editData.images.startsWith("data:image")
                                                  ? editData.images
                                                  : `data:image/png;base64,${editData.images}`
                                              }
                                              alt={editData.name}
                                              className="img-fluid mb-2"
                                              style={{ height: "100px", objectFit: "cover" }}
                                            />
                                          )}
                                          <div className="d-flex justify-content-between">
                                            <button
                                              className="btn btn-sm btn-primary"
                                              onClick={() => handleSaveEdit(space.id, market.id)}
                                            >
                                              Save
                                            </button>
                                            <button
                                              className="btn btn-sm btn-secondary"
                                              onClick={() => handleCancelEdit(space.id)}
                                            >
                                              Cancel
                                            </button>
                                          </div>
                                        </>
                                      ) : (
                                        <>
                                          {space.images ? (
                                            <img
                                              src={
                                                space.images.startsWith("data:image")
                                                  ? space.images
                                                  : `data:image/png;base64,${space.images}`
                                              }
                                              alt={space.name}
                                              className="card-img-top"
                                              style={{ height: "140px", objectFit: "cover" }}
                                            />
                                          ) : (
                                            <div className="bg-secondary text-white p-3 text-center">
                                              No Image
                                            </div>
                                          )}
                                          <div className="card-body p-2">
                                            <h6 className="mb-1">{space.name}</h6>
                                            <p className="mb-0">
                                              <strong>{space.type}</strong> - TZS{" "}
                                              {space.price.toLocaleString()}
                                            </p>
                                            <small className="text-muted">
                                              {space.available ? "Available" : "Booked"}
                                            </small>
                                            <div className="mt-2 d-flex justify-content-between">
                                              <button
                                                className="btn btn-sm btn-outline-primary"
                                                onClick={() => handleEditClick(space)}
                                              >
                                                Edit
                                              </button>
                                              <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => handleDelete(space.id)}
                                              >
                                                Delete
                                              </button>
                                            </div>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
            <ToastContainer />
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManageMarketInfo;
