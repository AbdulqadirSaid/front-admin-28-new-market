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
  const navigate = useNavigate();

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      const res = await axios.get(API_BASE_URL);
      console.log(res.data);
      setMarkets(res.data);
    } catch (error) {
      toast.error("Failed to load markets");
      console.error(error);
    }
  };

  const handleDeleteMarket = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this market?");
    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      toast.success("Market deleted successfully");
      fetchMarkets();
    } catch (error) {
      if (error.response && error.response.status === 500) {
        toast.error("Cannot delete: This market may have linked spaces or bookings.");
      } else {
        toast.error("Failed to delete market");
      }
      console.error("Delete error:", error);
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
                onClick={() => navigate("/add-market")}
              >
                <i className="bi bi-plus-lg me-2"></i>Add New Market
              </button>
            </div>

            <table className="table table-striped table-bordered align-middle">
              <thead className="table-primary">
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
                {markets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted">
                      No markets found.
                    </td>
                  </tr>
                ) : (
                  markets.map((market, index) => (
                    <tr key={market.id}>
                      <td>{index + 1}</td>
                      <td>
                        {market.image ? (
                          <img
                            className="table-image"
                            style={{
                              width: "100px",
                              height: "100px",
                              objectFit: "cover",
                              borderRadius: "4px",
                              display: "block",
                              margin: "0 auto",
                            }}
                            src={
                              market.image.startsWith("data:image")
                                ? market.image
                                : `data:image/jpeg;base64,${market.image}`
                            }
                            alt={`Market ${market.name}`}
                          />
                        ) : (
                          <div
                            style={{
                              width: "100px",
                              height: "100px",
                              backgroundColor: "#f0f0f0",
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              color: "#999",
                              fontSize: "14px",
                              borderRadius: "4px",
                            }}
                          >
                            No Image
                          </div>
                        )}
                      </td>
                      <td>{market.name}</td>
                      <td>{market.location}</td>
                      <td>
                        <span
                          className={
                            market.status === "Active"
                              ? "badge bg-success"
                              : "badge bg-danger"
                          }
                        >
                          {market.status}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group" role="group" aria-label="Actions">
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
                            onClick={() => handleDeleteMarket(market.id)}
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
 j