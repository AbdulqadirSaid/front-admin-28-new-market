import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets";

const ManageMarketInfo = () => {
  const [markets, setMarkets] = useState([]);
  const [editingMarketId, setEditingMarketId] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      const res = await axios.get(API_BASE_URL);
      setMarkets(res.data);
    } catch (err) {
      toast.error("Failed to load markets.");
    }
  };

  const handleEdit = (market) => {
    setEditingMarketId(market.id);
    setFormData({
      name: market.name,
      location: market.location,
      status: market.status,
      image: null,
    });
  };

  const handleCancel = () => {
    setEditingMarketId(null);
    setFormData({});
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSave = async (id) => {
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("location", formData.location);
      data.append("status", formData.status);
      if (formData.image) data.append("image", formData.image);

      await axios.put(`${API_BASE_URL}/update-with-image/${id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Market updated successfully.");
      setEditingMarketId(null);
      fetchMarkets();
    } catch (err) {
      toast.error("Update failed.");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 p-3 bg-light">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h4 className="mb-0">Manage My Markets</h4>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-bordered align-middle text-center">
                  <thead className="table-light">
                    <tr>
                      <th>#</th>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {markets.map((market, index) => (
                      <tr key={market.id}>
                        <td>{index + 1}</td>
                        <td>
                          {market.image ? (
                            <img
                              src={`data:image/png;base64,${market.image}`}
                              alt="Market"
                              className="img-thumbnail"
                              style={{ maxWidth: "100px", height: "70px", objectFit: "cover" }}
                            />
                          ) : (
                            <div className="text-muted small">No Image</div>
                          )}
                        </td>
                        <td>
                          {editingMarketId === market.id ? (
                            <input
                              type="text"
                              name="name"
                              value={formData.name}
                              onChange={handleChange}
                              className="form-control"
                            />
                          ) : (
                            market.name
                          )}
                        </td>
                        <td>
                          {editingMarketId === market.id ? (
                            <input
                              type="text"
                              name="location"
                              value={formData.location}
                              onChange={handleChange}
                              className="form-control"
                            />
                          ) : (
                            market.location
                          )}
                        </td>
                        <td>
                          {editingMarketId === market.id ? (
                            <select
                              name="status"
                              className="form-select"
                              value={formData.status}
                              onChange={handleChange}
                            >
                              <option value="Active">Active</option>
                              <option value="Inactive">Inactive</option>
                              <option value="Maintenance">Under Maintenance</option>
                            </select>
                          ) : (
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
                          )}
                        </td>
                        <td>
                          {editingMarketId === market.id ? (
                            <>
                              <input
                                type="file"
                                name="image"
                                accept="image/*"
                                onChange={handleChange}
                                className="form-control mb-2"
                              />
                              <button
                                className="btn btn-sm btn-success me-2"
                                onClick={() => handleSave(market.id)}
                              >
                                Save
                              </button>
                              <button
                                className="btn btn-sm btn-secondary"
                                onClick={handleCancel}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleEdit(market)}
                            >
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {markets.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-muted">
                          No markets found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="bottom-right" autoClose={3000} />
    </div>
  );
};

export default ManageMarketInfo;
