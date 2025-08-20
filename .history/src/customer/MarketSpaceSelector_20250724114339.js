import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const MarketSpaceSelector = ({ marketId, onSpaceSelected }) => {
  const [spaces, setSpaces] = useState([]);
  const [selectedSpaceId, setSelectedSpaceId] = useState(null);

  useEffect(() => {
    if (marketId) {
      axios
        .get(`http://localhost:8080/api/market-spaces/by-market/${marketId}`)
        .then((res) => setSpaces(res.data))
        .catch((err) => {
          console.error('Failed to fetch spaces:', err);
          toast.error('Failed to load market spaces.');
        });
    } else {
      toast.error('No market selected.');
    }
  }, [marketId]);

  const handleSelect = (space) => {
    if (space.available) {
      setSelectedSpaceId(space.id);
      onSpaceSelected(space);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: '#f8f9fa' }}>
          <h4 className="mb-3">Select a Market Space</h4>
          <div className="container">
            <div className="row">
              {spaces.map((space, idx) => (
                <div key={space.id} className="col-3 mb-3">
                  <button
                    type="button"
                    className={`btn w-100 fw-bold 
                      ${space.available ? 'btn-success' : 'btn-danger'} 
                      ${selectedSpaceId === space.id ? 'border border-4 border-primary' : ''}`}
                    onClick={() => handleSelect(space)}
                    disabled={!space.available}
                  >
                    {space.name || space.number || `Space ${idx + 1}`}
                    <br />
                    <small>TZS {space.price.toLocaleString()}</small>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={4000} />
    </div>
  );
};

export default MarketSpaceSelector;
