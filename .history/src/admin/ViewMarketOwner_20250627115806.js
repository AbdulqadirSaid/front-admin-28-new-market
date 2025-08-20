import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_BASE_URL = "http://localhost:8080/api/market-owners";

const ViewMarketOwner = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [owner, setOwner] = useState(null);
  const [markets, setMarkets] = useState([]); // State for markets
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOwner = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`);
        setOwner(response.data);
        await fetchMarkets(response.data.id); // Fetch markets for the owner
      } catch (err) {
        setError("Failed to fetch market owner details");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchMarkets = async (ownerId) => {
      try {
        const response = await axios.get(`http://localhost:8080/api/markets/owner/${ownerId}`);
        setMarkets(response.data);
      } catch (err) {
        console.error("Failed to fetch markets", err);
      }
    };

    fetchOwner();
  }, [id]);

  if (loading) return <div className="text-center py-5">Loading...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!owner)
    return <div className="alert alert-warning">Market owner not found</div>;

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-3">
          <div className="container-fluid">
            <div className="card shadow">
              <div className="card-header py-3 d-flex justify-content-between align-items-center">
                <h5 className="m-0 font-weight-bold">Market Owner Details</h5>
                <Link to="/market-owners" className="btn btn-secondary">
                  Back to List
                </Link>
              </div>
              <div className="card-body">
                <div className="row mb-4">
                  <div className="col-md-2">
                    <div className="text-center py-4 bg-light rounded">
                      <i
                        className="bi bi-person-circle"
                        style={{ fontSize: "5rem" }}
                      ></i>
                    </div>
                  </div>
                  <div className="col-md-10">
                    <div className="row">
                      <div className="col-md-6">
                        <h4>{owner.name}</h4>
                        <p className="text-muted">{owner.email}</p>
                      </div>
                      <div className="col-md-6 text-end">
                        <span
                          className={`badge ${
                            owner.status === "Active"
                              ? "bg-success"
                              : "bg-danger"
                          }`}
                        >
                          {owner.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <h6 className="text-primary">Basic Information</h6>
                      <hr />
                      <p>
                        <strong>Username:</strong> {owner.username}
                      </p>
                      <p>
                        <strong>Phone:</strong> {owner.phone}
                      </p>
                      <p>
                        {/* <strong>Market:</strong> {owner.market} */}
                      </p>
                      <p>
                        <strong>Registered:</strong>{" "}
                        {new Date(owner.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <h6 className="text-primary">Additional Information</h6>
                      <hr />
                      <p>
                        <strong>Address:</strong> {owner.address || "N/A"}
                      </p>
                      <p>
                        <strong>Last Updated:</strong>{" "}
                        {new Date(owner.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <h6 className="text-primary">List of Markets</h6>
                  <hr />
                  {markets.length > 0 ? (
                    <ul>
                      {markets.map((market) => (
                        <li key={market.id}>{market.name}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>No markets found for this owner.</p>
                  )}
                </div>

                <div className="mt-4">
                  <Link
                    to={`/edit-market-owner/${owner.id}`}
                    className="btn btn-primary me-2"
                  >
                    Edit Profile
                  </Link>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => navigate("/market-owners")}
                  >
                    Back to List
                  </button>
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
