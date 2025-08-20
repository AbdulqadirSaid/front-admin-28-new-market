import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const API_BASE_URL = 'http://localhost:8080/api/markets';

const ManageMarketInfo = () => {
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    status: 'Active',
    image: null,
    ownerId: null
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      const response = await axios.get(API_BASE_URL);
      setMarkets(response.data);
    } catch (error) {
      setError('Failed to fetch markets');
      toast.error('Failed to fetch markets');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'file' ? files[0] : value,
    });
  };

  const handleEdit = (market) => {
    setSelectedMarket(market);
    setFormData({
      name: market.name,
      location: market.location,
      status: market.status,
      image: null,
      ownerId: market.owner?.id || null
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this market?')) {
      try {
        await axios.delete(`${API_BASE_URL}/${id}`);
        toast.success('Market deleted successfully');
        fetchMarkets();
        if (selectedMarket?.id === id) {
          resetForm();
        }
      } catch (error) {
        toast.error('Failed to delete market');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        formDataToSend.append(key, value);
      }
    });

    try {
      if (selectedMarket) {
        await axios.put(
          `${API_BASE_URL}/update-with-image/${selectedMarket.id}`,
          formDataToSend,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        toast.success('Market updated successfully');
      } else {
        await axios.post(
          `${API_BASE_URL}/upload`,
          formDataToSend,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        toast.success('Market added successfully');
      }
      fetchMarkets();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save market');
    }
  };

  const resetForm = () => {
    setSelectedMarket(null);
    setFormData({
      name: '',
      location: '',
      status: 'Active',
      image: null,
      ownerId: null
    });
  };

  const viewMarketDetails = (marketId) => {
    navigate(`/market-details/${marketId}`);
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 p-3">
          <div className="container-fluid">
            <div className="card shadow mb-4">
              <div className="card-header py-3 d-flex justify-content-between align-items-center">
                <h5 className="m-0 font-weight-bold text-primary">
                  {selectedMarket ? 'Edit Market' : 'Add New Market'}
                </h5>
                {selectedMarket && (
                  <button 
                    className="btn btn-outline-secondary"
                    onClick={resetForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row g-3 mb-4">
                    <div className="col-md-6">
                      <label className="form-label">Market Name</label>
                      <input
                        type="text"
                        className="form-control"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Location</label>
                      <input
                        type="text"
                        className="form-control"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Status</label>
                      <select
                        className="form-select"
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Maintenance">Under Maintenance</option>
                      </select>
                    </div>
                    <div className="col-md-8">
                      <label className="form-label">
                        {formData.image?.name || 'Upload Market Image'}
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        name="image"
                        onChange={handleChange}
                        accept="image/*"
                      />
                    </div>
                  </div>
                  <div className="d-flex justify-content-end gap-2">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={resetForm}
                    >
                      Reset
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                    >
                      {selectedMarket ? 'Update Market' : 'Add Market'}
                    </button>
                  </div>
                </form>
                
                <div className="mt-5">
                  <h5 className="mb-3">Market List</h5>
                  {loading ? (
                    <div className="text-center py-4">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : error ? (
                    <div className="alert alert-danger">{error}</div>
                  ) : markets.length === 0 ? (
                    <div className="alert alert-info">No markets found.</div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead className="table-light">
                          <tr>
                            <th>Name</th>
                            <th>Location</th>
                            <th>Status</th>
                            <th>Owner</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {markets.map((market) => (
                            <tr key={market.id}>
                              <td>
                                <button 
                                  className="btn btn-link p-0 text-decoration-none"
                                  onClick={() => viewMarketDetails(market.id)}
                                >
                                  {market.name}
                                </button>
                              </td>
                              <td>{market.location || 'N/A'}</td>
                              <td>
                                <span 
                                  className={`badge ${
                                    market.status === 'Active' 
                                      ? 'bg-success' 
                                      : market.status === 'Inactive' 
                                      ? 'bg-danger' 
                                      : 'bg-warning'
                                  }`}
                                >
                                  {market.status}
                                </span>
                              </td>
                              <td>{market.owner?.name || 'N/A'}</td>
                              <td>
                                <div className="d-flex gap-2">
                                  <button
                                    onClick={() => handleEdit(market)}
                                    className="btn btn-sm btn-outline-primary"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDelete(market.id)}
                                    className="btn btn-sm btn-outline-danger"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="bottom-right" autoClose={3000} />
    </div>
  );
};

export default ManageMarketInfo;
