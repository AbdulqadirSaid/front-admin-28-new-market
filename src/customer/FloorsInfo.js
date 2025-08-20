import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const FloorsInfo = () => {
  const [floors, setFloors] = useState([]);
  const [market, setMarket] = useState(null); // <-- Store market data here
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const query = new URLSearchParams(useLocation().search);
  const marketId = query.get("market");
  const navigate = useNavigate();

  useEffect(() => {
    if (!marketId) {
      setError("Market ID not provided.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch floors for the market
        const floorsResponse = await axios.get(
          `http://localhost:8080/floors/market/${marketId}`
        );
        setFloors(floorsResponse.data);

        // Fetch market info (including name)
        const marketResponse = await axios.get(
          `http://localhost:8080/api/markets/${marketId}`
        );
        setMarket(marketResponse.data);
      } catch (err) {
        setError("Failed to fetch data: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [marketId]);

  const handleFloorClick = (floorId) => {
    navigate(`/market-spaces?floor=${floorId}`);
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1" style={{ backgroundColor: "#f8f9fa" }}>
          <div className="container py-5">
            {/* Back button */}
            <button
              className="btn btn-secondary mb-4"
              onClick={() => navigate(-1)}
            >
              &larr; Back to Markets
            </button>

            {loading && <div>Loading floors...</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            {!loading && !error && floors.length === 0 && (
              <div>No floors found for this market.</div>
            )}

            {!loading && !error && floors.length > 0 && (
              <>
                <h2
                  className="text-center mb-4"
                  style={{
                    fontWeight: "700",
                    color: "#2c3e50",
                    textShadow: "1px 1px 2px rgba(0,0,0,0.1)",
                    borderBottom: "3px solid #3498db",
                    paddingBottom: "8px",
                    maxWidth: "400px",
                    margin: "0 auto",
                  }}
                >
                  Building Floor Of{" "}
                  <span className="text-primary">
                    {market ? market.name : marketId}
                  </span>
                </h2>

                <div className="row row-cols-1 row-cols-md-3 g-4 mt-3">
                  {floors.map((floor) => (
                    <div key={floor.id} className="col">
                      <div
                        className="card h-100 shadow-sm cursor-pointer"
                        style={{ cursor: "pointer" }}
                        onClick={() => handleFloorClick(floor.id)}
                      >
                        <div className="card-body">
                          <h5 className="card-title">{floor.name}</h5>
                          <p className="card-text">{floor.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default FloorsInfo;
