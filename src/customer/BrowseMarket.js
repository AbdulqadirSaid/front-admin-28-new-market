import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { NavLink } from "react-router-dom";
import axios from "axios";
import KwereImage from "../images/Kwere_Image.jpg";

const BrowseMarket = () => {
  const [markets, setMarkets] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMarkets = async () => {
      try {
        const response = await axios.get("http://localhost:8080/api/markets");
        setMarkets(response.data);
      } catch (err) {
        setError("Failed to fetch markets: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMarkets();
  }, []);

  const filteredMarkets = markets.filter((market) =>
    market.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1">
          {/* Hero Section */}
          <section
            className="py-5 text-center text-white"
            style={{
              backgroundImage: `linear-gradient(rgba(0,0,0,0.65), rgba(0,0,0,0.4)), url(${KwereImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              minHeight: "250px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "inset 0 0 100px rgba(0,0,0,0.6)",
              borderBottomLeftRadius: "20px",
              borderBottomRightRadius: "20px",
            }}
          >
            <div className="container">
              <h1
                className="display-4 fw-bold mb-3"
                style={{ textShadow: "2px 2px 8px rgba(0,0,0,0.8)", fontFamily: "'Poppins', sans-serif" }}
              >
                Discover the Best Markets Near You!
              </h1>
              <p
                className="lead fs-5"
                style={{ textShadow: "1px 1px 6px rgba(0,0,0,0.7)", fontFamily: "'Open Sans', sans-serif" }}
              >
                Explore amazing markets and find unique local products.
              </p>
            </div>
          </section>

          {/* Search Bar */}
          <div className="container py-5">
            <div className="row justify-content-center mb-5">
              <div className="col-lg-6">
                <div className="input-group input-group-lg shadow rounded-pill overflow-hidden border border-primary">
                  <input
                    type="search"
                    placeholder="Search markets by name..."
                    className="form-control border-0"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search markets"
                    style={{
                      boxShadow: "none",
                      fontSize: "1.15rem",
                      paddingLeft: "1.2rem",
                      fontFamily: "'Open Sans', sans-serif",
                    }}
                  />
                  <button
                    className="btn btn-primary d-flex align-items-center justify-content-center px-4"
                    aria-label="Search button"
                    style={{
                      transition: "background-color 0.3s ease",
                    }}
                  >
                    <i className="bi bi-search fs-5"></i>
                  </button>
                </div>
              </div>
            </div>

            {/* Markets Grid */}
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {loading && (
                <div className="col-12 text-center py-5">
                  <div className="spinner-border text-primary" role="status" />
                </div>
              )}
              {error && (
                <div className="col-12 text-center py-5">
                  <div className="alert alert-danger shadow">{error}</div>
                </div>
              )}
              {!loading && !error && filteredMarkets.length === 0 && (
                <div className="col-12 text-center py-5">
                  <div className="alert alert-info shadow">
                    No markets found matching your search.
                  </div>
                </div>
              )}
              {!loading &&
                !error &&
                filteredMarkets.map((market) => (
                  <div key={market.id} className="col">
                    <div
                      className="card h-100 border-0 shadow-sm market-card rounded-4 overflow-hidden"
                      style={{ cursor: "pointer", transition: "transform 0.3s ease, box-shadow 0.3s ease" }}
                    >
                      <div
                        className="overflow-hidden"
                        style={{ height: "200px", borderTopLeftRadius: "16px", borderTopRightRadius: "16px" }}
                      >
                        <img
                          src={market.image ? `data:image/jpeg;base64,${market.image}` : KwereImage}
                          alt={market.name}
                          className="card-img-top img-hover-scale"
                          style={{
                            objectFit: "cover",
                            width: "100%",
                            height: "100%",
                            transition: "transform 0.5s ease",
                            borderTopLeftRadius: "16px",
                            borderTopRightRadius: "16px",
                          }}
                        />
                      </div>
                      <div className="card-body d-flex flex-column">
                        <h5
                          className="card-title fw-semibold"
                          style={{ fontFamily: "'Poppins', sans-serif", fontWeight: "600" }}
                        >
                          {market.name}
                        </h5>
                        <p
                          className="text-muted mb-4 d-flex align-items-center"
                          style={{ fontSize: "1rem" }}
                        >
                          <i className="bi bi-geo-alt-fill me-2 text-primary fs-5"></i>
                          {market.location}
                        </p>
                        <NavLink
                          to={`/select-floors?market=${market.id}`}
                          className="btn btn-primary mt-auto shadow-sm fw-semibold rounded-pill"
                          style={{
                            letterSpacing: "0.6px",
                            fontSize: "1rem",
                            transition: "background-color 0.3s ease",
                          }}
                        >
                          <i className="bi bi-calendar-plus me-2"></i> Browse Now
                        </NavLink>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </main>
      </div>
      <Footer />

      {/* Custom styles */}
      <style>{`
        .market-card:hover {
          box-shadow: 0 12px 24px rgba(0,0,0,0.18);
          transform: translateY(-6px);
        }
        .img-hover-scale:hover {
          transform: scale(1.06);
        }
        input::placeholder {
          color: #6c757d;
          opacity: 1;
        }
        input:focus {
          outline: none;
          box-shadow: 0 0 0 0.3rem rgba(13, 110, 253, 0.5);
        }
        button.btn-primary:hover {
          background-color: #0b5ed7;
          border-color: #0b5ed7;
        }
      `}</style>
    </div>
  );
};

export default BrowseMarket;
