import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api/market-owners";

const ViewMarketOwner = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOwnerDetails();
  }, [id]);

  const fetchOwnerDetails = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/${id}`);
      setOwner(response.data);
    } catch (err) {
      console.error("Error fetching market owner:", err);
      setError("Failed to load market owner details.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-5">Loading...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!owner) return <div className="text-center py-5">No data found.</div>;

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-3">
          <div className="container">
            <div className="card shadow mb-4">
              <div className="card-header py-3 d-flex justify-content-between align-items-center">
                <h5 className="m-0 font-weight-bold">Market Owner Details</h5>
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate(-1)}
                >
                  Back
                </button>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <strong>Full Name:</strong>
                    <p>{owner.fullName}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <strong>Email:</strong>
                    <p>{owner.email}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <strong>Phone:</strong>
                    <p>{owner.phone}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <strong>Market:</strong>
                    <p>{owner.market?.name || "N/A"}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <strong>Status:</strong>
                    <p>{owner.status || "Active"}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <strong>Created At:</strong>
                    <p>{owner.createdAt ? new Date(owner.createdAt).toLocaleDateString() : "N/A"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ViewMarketOwner;
