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

  // Filter markets based on the search query
  const filteredMarkets = markets.filter(market =>
    market.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1" style={{ backgroundColor: '#f8f9fa' }}>
          <section className="py-5 text-center text-white position-relative overflow-hidden" style={{ backgroundColor: '#007bff', minHeight: '350px' }}>
            <div className="container px-2">
              <h1 className="display-4 fw-bold mb-3">Gundua Masoko Bora Karibu Nawe!</h1>
              <p className="lead fs-5 mb-4">Chunguza masoko yenye kupendeza, pata bidhaa za kipekee, na hifadhi vibanda vyako kwa urahisi.</p>
            </div>
          </section>

          <div className="container py-5">
            <h2 className="mb-4 text-center text-primary fw-bold">Masoko Yanayopatikana</h2>
            <p className="lead text-center text-muted mb-5">Tafuta soko lako lijalo au hazina ya bidhaa za ndani.</p>

            <input
              type="text"
              placeholder="Tafuta soko kwa jina..."
              className="form-control form-control-lg mb-5"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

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
                filteredMarkets.map((market, index) => (
                  <div key={market.id} className="col">
                    <div className="card h-100 shadow-sm border-0">
                      <img
                        src={`data:image/jpeg;base64,${market.image}`} // Displaying the image from Base64
                        className="card-img-top"
                        alt={market.name}
                        style={{ height: '220px', objectFit: 'cover' }}
                      />
                      <div className="card-body d-flex flex-column justify-content-between p-3">
                        <h5 className="card-title fw-bold mb-2">{market.name}</h5>
                        <NavLink
                          to="/booking"
                          className="btn btn-primary btn-lg mt-auto fw-bold"
                        >
                          Book Now <i className="bi bi-arrow-right-circle-fill ms-1"></i>
                        </NavLink>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-12 text-center">
                  <p className="text-muted fs-5">Hakuna soko lililopatikana linalolingana na utafutaji wako. Jaribu jina tofauti.</p>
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
