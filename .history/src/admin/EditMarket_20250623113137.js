import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css"; // Ensure Bootstrap is imported

const API_BASE_URL = "http://localhost:8080/api/markets";

const ViewMarket = () => {
  const { id } = useParams();
  const [market, setMarket] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMarket = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/${id}`);
        setMarket(res.data);
      } catch (error) {
        console.error("Failed to load market details", error);
        toast.error("Failed to load market details");
        navigate("/manage-markets");
      }
    };
    fetchMarket();
  }, [id, navigate]);

  if (!market) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <div className="container mt-5 flex-grow-1">
          <ToastContainer position="top-right" autoClose={2000} />
          <h2 className="text-center mb-4">View Market Information</h2>
          <div className="card shadow">
            <div className="card-body">
              <h4 className="text-primary">Owner Information</h4>
              <p className="card-title">
                <strong>Owner Name:</strong> {market.owner.name}
              </p>
              <p className="card-title">
                <strong>Owner Email:</strong> {market.owner.email}
              </p>
              <p className="card-title">
                <strong>Owner Phone:</strong> {market.owner.phone}
              </p>
              <p className="card-title">
                <strong>Owner Address:</strong> {market.owner.address}
              </p>

              <h4 className="text-primary mt-4">More Market Information</h4>
              <p className="card-title">
                <strong>Market Name:</strong> {market.name}
              </p>
              <p className="card-subtitle mb-2 text-muted">
                <strong>Market Location:</strong> {market.location}
              </p>

              <div className="text-center mb-3">
                <img
                  className="img-fluid rounded"
                  style={{
                    maxWidth: "100%",
                    height: "200px",
                    objectFit: "cover",
                  }}
                  src={`data:image/png;base64,${market.image}`}
                  alt={`Market ${market.name}`}
                />
              </div>
              <div className="d-flex justify-content-between">
                <Link to={`/edit-market/${market.id}`} className="btn btn-warning">
                  Edit Market
                </Link>
                <Link to="/manage-markets" className="btn btn-secondary">
                  Back to Markets
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ViewMarket;
