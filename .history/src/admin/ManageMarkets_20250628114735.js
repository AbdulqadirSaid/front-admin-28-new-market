import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets";

const ViewMarket = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [market, setMarket] = useState(null);

  useEffect(() => {
    fetchMarket();
  }, []);

  const fetchMarket = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/${id}`);
      setMarket(response.data);
    } catch (error) {
      toast.error("Failed to fetch market details");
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
            <h2 className="text-primary mb-4">Market Details</h2>
            {market ? (
              <div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Market Name:</label>
                  <div>{market.name}</div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Location:</label>
                  <div>{market.location}</div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Status:</label>
                  <div>
                    <span
                      className={`badge ${
                        market.status === "Active" ? "bg-success" : "bg-secondary"
                      }`}
                    >
                      {market.status}
                    </span>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Market Image:</label>
                  <div>
                    {market.image ? (
                      <img
                        src={`data:image/png;base64,${market.image}`}
                        alt={market.name}
                        style={{ width: "200px", height: "200px", objectFit: "cover" }}
                      />
                    ) : (
                      <span>No image available</span>
                    )}
                  </div>
                </div>
                <button
                  className="btn btn-secondary mt-3"
                  onClick={() => navigate("/manage-markets")}
                >
                  Back to Manage Markets
                </button>
              </div>
            ) : (
              <div>Loading...</div>
            )}
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
};

export default ViewMarket;
