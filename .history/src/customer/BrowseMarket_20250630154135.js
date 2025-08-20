import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { NavLink } from 'react-router-dom';
import axios from 'axios';

// Import background image
import MarketBackground from '../images/market-background.jpg'; // Add your image file

const BrowseMarket = () => {
  const [markets, setMarkets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch markets from the backend
  const fetchMarkets = async () => {
    try {
      const response = await axios.get('/api/markets');
      setMarkets(response.data);
    } catch (err) {
      setError('Failed to fetch markets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarkets();
  }, []);

  // Filter markets based on search query
  const filteredMarkets = markets.filter(market =>
    market.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1" style={{ backgroundColor: '#f8f9fa' }}>
          {/* Hero Section with Background Image */}
          <section
            className="py-5 text-center text-white position-relative overflow-hidden"
            style={{
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.4)), url(${MarketBackground})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              minHeight: '400px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <div className="container px-4">
              <div className="animate__animated animate__fadeInDown">
                <h1 className="display-4 fw-bold mb-3">
                  Discover the Best Markets Near You!
                </h1>
                <p className="lead fs-4 mb-4">
                  Explore amazing markets and find unique local products
                </p>
              </div>
            </div>
          </section>

          {/* Market Content Section */}
          <div className="container py-5">
            <div className="row justify-content-center">
              <div className="col-lg-8 text-center mb-5">
                <h2 className="text-primary fw-bold mb-3">Available Markets</h2>
                <p className="lead text-muted">
                  Browse through our selection of vibrant local markets
                </p>
              </div>
            </div>

            {/* Search Bar */}
            <div className="row justify-content-center mb-5">
              <div className="col-lg-6">
                <div className="input-group input-group-lg shadow-sm">
                  <input
                    type="text"
                    placeholder="Search markets by name..."
                    className="form-control"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button className="btn btn-primary" type="button">
                    <i className="bi bi-search"></i>
                  </button>
                </div>
              </div>
            </div>

            {/* Market Cards Grid */}
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {loading && (
                <div className="col-12 text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-3 text-muted">Loading markets...</p>
                </div>
              )}
              
              {error && (
                <div className="col-12 text-center py-5">
                  <div className="alert alert-danger">
                    {error} 
                    <button 
                      className="btn btn-link text-danger"
                      onClick={fetchMarkets}
                    >
                      Try again
                    </button>
                  </div>
                </div>
              )}
              
              {!loading && !error && filteredMarkets.map((market) => (
                <div key={market.id} className="col mb-4">
                  <div className="card h-100 shadow-sm border-0 market-card-hover">
                    <div style={{ height: '200px', overflow: 'hidden' }}>
                      <img
                        src={market.image 
                          ? `data:image/jpeg;base64,${market.image}`
                          : MarketBackground} // Fallback image
                        className="card-img-top h-100 w-100"
                        alt={market.name}
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                    <div className="card-body">
                      <h5 className="card-title fw-bold">{market.name}</h5>
                      <p className="text-muted">
                        <i className="bi bi-geo-alt-fill me-2"></i>
                        {market.location}
                      </p>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span className={`badge ${market.status === 'ACTIVE' 
                          ? 'bg-success'
                          : 'bg-secondary'}`}>
                          {market.status}
                        </span>
                      </div>
                      <NavLink
                        to={`/booking?market=${market.id}`}
                        className="btn btn-primary w-100"
                      >
                        <i className="bi bi-calendar-plus me-2"></i>
                        Book Now
                      </NavLink>
                    </div>
                  </div>
                </div>
              ))}
              
              {!loading && !error && filteredMarkets.length === 0 && (
                <div className="col-12 text-center py-5">
                  <div className="alert alert-info">
                    No markets found matching your search. Try a different name.
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default BrowseMarket;
