import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { NavLink } from 'react-router-dom';
import axios from 'axios';
import KwereImage from '../images/Kwere_Image.jpg'; // Background image

const BrowseMarket = () => {
  const [markets, setMarkets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMarkets = async () => {
      try {
        const response = await axios.get('http://localhost:8080/api/markets'); // Ensure the correct URL
        setMarkets(response.data);
      } catch (err) {
        setError('Failed to fetch markets: ' + err.message); // Improved error message
      } finally {
        setLoading(false);
      }
    };
    fetchMarkets();
  }, []);

  const filteredMarkets = markets.filter(market =>
    market.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1" style={{ backgroundColor: '#f8f9fa' }}>
          <section
            className="py-5 text-center text-white"
            style={{
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.4)), url(${KwereImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              minHeight: '400px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <div className="container">
              <h1 className="display-4 fw-bold">Discover the Best Markets Near You!</h1>
              <p className="lead">Explore amazing markets and find unique local products.</p>
            </div>
          </section>

          <div className="container py-5">
            <div className="row justify-content-center mb-5">
              <div className="col-lg-6">
                <div className="input-group input-group-lg">
                  <input
                    type="text"
                    placeholder="Search markets by name..."
                    className="form-control"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button className="btn btn-primary">
                    <i className="bi bi-search"></i>
                  </button>
                </div>
              </div>
            </div>

            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {loading && (
                <div className="col-12 text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              )}
              {error && (
                <div className="col-12 text-center py-5">
                  <div className="alert alert-danger">{error}</div>
                </div>
              )}
              {!loading && !error && filteredMarkets.map((market) => (
                <div key={market.id} className="col mb-4">
                  <div className="card h-100 shadow-sm border-0">
                    <img
                      src={market.image ? `data:image/jpeg;base64,${market.image}` : KwereImage}
                      className="card-img-top"
                      alt={market.name}
                      style={{ objectFit: 'cover', height: '200px' }}
                    />
                    <div className="card-body">
                      <h5 className="card-title">{market.name}</h5>
                      <p className="text-muted">
                        <i className="bi bi-geo-alt-fill me-2"></i>{market.location}
                      </p>
                      <NavLink to={`/booking?market=${market.id}`} className="btn btn-primary w-100">
                        <i className="bi bi-calendar-plus me-2"></i>Book Now
                      </NavLink>
                    </div>
                  </div>
                </div>
              ))}
              {!loading && !error && filteredMarkets.length === 0 && (
                <div className="col-12 text-center py-5">
                  <div className="alert alert-info">No markets found matching your search.</div>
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
  