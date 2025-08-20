import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets";

const ViewMarket = () => {
  const { id } = useParams(); // Get the market ID from the URL
  const [market, setMarket] = useState(null);

  const fetchMarket = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/${id}`);
      setMarket(res.data);
    } catch (error) {
      toast.error("Failed to load market details");
      console.error(error);
    }
  }, [id]);

  useEffect(() => {
    fetchMarket();
  }, [fetchMarket]);

  if (!market) {
    return <div>Loading...</div>; // Show a loading message while fetching data
  }

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4">
          <div className="container bg-white p-4 rounded shadow">
            <h2 className="text-primary mb-4">Market Details</h2>
            <div className="mb-3">
              <strong>Market Name:</strong> {market.name}
            </div>
            <div className="mb-3">
              <strong>Location:</strong> {market.location}
            </div>
            <div className="mb-3">
              <strong>Status:</strong> 
              <span className={market.status === "Active" ? "badge bg-success" : "badge bg-secondary"}>
                {market.status}
              </span>
            </div>
            <div className="mb-3 text-center">
              <strong>Image:</strong>
              <div style={{ position: "relative", width: "100%", height: "auto" }}>
                <img
                  src={`data:image/png;base64,${market.image}`}
                  alt={`Market ${market.name}`}
                  style={{ width: "100%", height: "200px", objectFit: "cover" }} // Adjusted height to 200px
                />
                <div className="position-absolute" style={{ 
                  bottom: "10px", // Positioning the text at the bottom
                  left: "50%", 
                  transform: "translateX(-50%)", 
                  color: "white", 
                  textShadow: "2px 2px 4px rgba(0, 0, 0, 0.7)", 
                  fontSize: "20px", 
                  backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
                  padding: "5px 10px",
                  borderRadius: "5px"
                }}>
                  {market.name} {/* Display the market name on the image */}
                </div>
              </div>
            </div>
            <Link to="/manage-markets" className="btn btn-primary">
              Back to Markets
            </Link>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
};

export default ViewMarket;
