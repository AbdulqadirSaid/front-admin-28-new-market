import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets";

const ManageMarkets = () => {
  const [markets, setMarkets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newMarket, setNewMarket] = useState({
    name: "",
    location: "",
    status: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      const res = await axios.get(API_BASE_URL);
      setMarkets(res.data);
    } catch (error) {
      toast.error("Failed to load markets");
      console.error(error);
    }
  };

  const handleAddMarket = async () => {
    try {
      await axios.post(API_BASE_URL, newMarket);
      toast.success("Market added successfully");
      setShowForm(false);
      fetchMarkets(); // Refresh the market list
      navigate("/markets"); // Navigate to the markets page or any other page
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
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="text-primary">
                <i className="bi bi-shop me-2"></i>Manage Markets
              </h3>
              <button
                className="btn btn-success"
                onClick={() => setShowForm(!showForm)}
              >
                <i className="bi bi-plus-lg me-2"></i>Add New Market
              </button>
            </div>

            {showForm && (
              <div className="mb-4">
                <h5>Add Market</h5>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddMarket();
                  }}
                >
                  <div className="mb-3">
                    <label className="form-label">Market Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newMarket.name}
                      onChange={(e) =>
                        setNewMarket({ ...newMarket, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newMarket.location}
                      onChange={(e) =>
                        setNewMarket({ ...newMarket, location: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={newMarket.status}
                      onChange={(e) =>
                        setNewMarket({ ...newMarket, status: e.target.value })
                      }
                      required
                    >
                      <option value="">Select Status</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Add Market
                  </button>
                </form>
              </div>
            )}

            <table className="table table-striped table-bordered align-middle">
              <thead className="table-primary">
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {markets.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted">
                      No markets found.
                    </td>
                  </tr>
                ) : (
                  markets.map((market, index) => (
                    <tr key={market.id}>
                      <td>{index + 1}</td>
                      <td>{market.name}</td>
                      <td>{market.location}</td>
                      <td>
                        <span
                          className={
                            market.status === "Active"
                              ? "badge bg-success"
                              : "badge bg-secondary"
                          }
                        >
                          {market.status}
                        </span>
                      </td>
                      <td>
                        <div
                          className="btn-group"
                          role="group"
                          aria-label="Actions"
                        >
                          <Link
                            to={`/view-market/${market.id}`}
                            className="btn btn-sm btn-info"
                            title="View"
                          >
                            <i className="bi bi-eye"></i>
                          </Link>
                          <Link
                            to={`/edit-market/${market.id}`}
                            className="btn btn-sm btn-primary"
                            title="Edit"
                          >
                            <i className="bi bi-pencil-square"></i>
                          </Link>
                          <button
                            className="btn btn-sm btn-danger"
                            title="Delete"
                            onClick={() => {
                              /* Add delete functionality */
                            }}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
};

export default ManageMarkets;
