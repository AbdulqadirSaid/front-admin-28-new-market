import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { NavLink } from 'react-router-dom';
import axios from 'axios';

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
          {/* Hero Section */}
          <section
            className="py-5 text-center text-white position-relative overflow-hidden"
            style={{
              backgroundColor: '#007bff',
              minHeight: '350px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <div className="container px-2">
              <h1 className="display-4 fw-bold mb-3">
                Discover the Best Markets Near You!
              </h1>
              <p className="lead fs-5 mb-4">
                Explore amazing markets, find unique products, and easily book stalls.
              </p>
            </div>
          </section>

          {/* Market Content Section */}
          <div className="container py-5">
            <h2 className="mb-4 text-center text-primary fw-bold">Available Markets</h2>
            <p className="lead text-center text-muted mb-5">
              Find your perfect market or local product collection.
            </p>

            {/* Search Bar */}
            <input
              type="text"
              placeholder="Search market by name..."
              className="form-control form-control-lg mb-5 shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            {/* Market Cards Grid */}
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 justify-content-center">
              {loading && (
                <div className="col-12 text-center">
                  <p className="text-muted fs-5">Loading markets...</p>
                </div>
              )}
              
              {error && (
                <div className="col-12 text-center">
                  <p className="text-danger fs-5">{error}</p>
                </div>
              )}
              
              {filteredMarkets.length > 0 ? (
                filteredMarkets.map((market) => (
                  <div key={market.id} className="col">
                    <div className="card h-100 shadow-sm border-0 market-card">
                      <img
                        src={`data:Kwere-Image/jpeg;base64,${market.image}`}
                        className="card-img-top"
                        alt={market.name}
                        style={{ height: '220px', objectFit: 'cover' }}
                      />
                      <div className="card-body d-flex flex-column">
                        <h5 className="card-title fw-bold">{market.name}</h5>
                        <p className="text-muted mb-3">{market.location}</p>
                        <p className="mb-3">
                          <span className={`badge ${
                            market.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'
                          }`}>
                            {market.status}
                          </span>
                        </p>
                        <NavLink
                          to={`/booking?market=${market.id}`}
                          className="btn btn-primary mt-auto align-self-start"
                        >
                          Book Now <i className="bi bi-arrow-right-circle-fill ms-1"></i>
                        </NavLink>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                !loading && (
                  <div className="col-12 text-center">
                    <p className="text-muted fs-5">
                      No markets found matching your search. Try a different name.
                    </p>
                  </div>
                )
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
