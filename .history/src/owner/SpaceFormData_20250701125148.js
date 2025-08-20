import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AddMarketSpaceForm = () => {
  const [markets, setMarkets] = useState([]);
  const [formData, setFormData] = useState({
    marketId: '',
    name: '',
    number: '',
    type: '',
    price: '',
    available: true,
  });

  useEffect(() => {
    axios.get('http://localhost:8080/api/markets')
      .then(res => setMarkets(res.data))
      .catch(() => toast.error("Failed to load markets."));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { marketId, name, number, type, price } = formData;

    if (!marketId || !name || !number || !type || !price) {
      toast.error("Please fill all required fields.");
      return;
    }

    if (isNaN(price) || Number(price) <= 0) {
      toast.error("Price must be a positive number.");
      return;
    }

    try {
      await axios.post('http://localhost:8080/api/market-spaces/post', {
        name,
        number,
        type,
        price: Number(price),
        available: formData.available,
        market: { id: Number(marketId) }
      });

      toast.success("Market Space added successfully!");
      setFormData({
        marketId: '',
        name: '',
        number: '',
        type: '',
        price: '',
        available: true,
      });
    } catch {
      toast.error("Failed to add market space.");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4 bg-light">
          <div className="container">
            <h2 className="mb-4">Add Market Space</h2>
            <form onSubmit={handleSubmit}>

              {/* Market Selection */}
              <div className="mb-3">
                <label htmlFor="marketId" className="form-label">Select Market <span className="text-danger">*</span></label>
                <select
                  id="marketId"
                  name="marketId"
                  className="form-select"
                  value={formData.marketId}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select Market --</option>
                  {markets.map(market => (
                    <option key={market.id} value={market.id}>
                      {market.name} - {market.location}
                    </option>
                  ))}
                </select>
              </div>

              {/* Market Space Name */}
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Space Name <span className="text-danger">*</span></label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter space name"
                />
              </div>

              <div className="row g-3 mb-3">
                {/* Number */}
                <div className="col-md-4">
                  <label htmlFor="number" className="form-label">Number <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    id="number"
                    name="number"
                    className="form-control"
                    value={formData.number}
                    onChange={handleChange}
                    required
                    placeholder="Space number"
                  />
                </div>

                {/* Type */}
                <div className="col-md-4">
                  <label htmlFor="type" className="form-label">Type <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    id="type"
                    name="type"
                    className="form-control"
                    value={formData.type}
                    onChange={handleChange}
                    required
                    placeholder="Type of space"
                  />
                </div>

                {/* Price */}
                <div className="col-md-4">
                  <label htmlFor="price" className="form-label">Price (TZS) <span className="text-danger">*</span></label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    className="form-control"
                    value={formData.price}
                    onChange={handleChange}
                    min="1"
                    required
                    placeholder="Price in TZS"
                  />
                </div>
              </div>

              {/* Available checkbox */}
              <div className="form-check mb-4">
                <input
                  type="checkbox"
                  id="available"
                  name="available"
                  className="form-check-input"
                  checked={formData.available}
                  onChange={handleChange}
                />
                <label htmlFor="available" className="form-check-label">Available</label>
              </div>

              {/* Buttons */}
              <div className="d-flex justify-content-between">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setFormData({
                    marketId: '',
                    name: '',
                    number: '',
                    type: '',
                    price: '',
                    available: true,
                  })}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">Add Market Space</button>
              </div>

            </form>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={5000} />
    </div>
  );
};

export default AddMarketSpaceForm;
