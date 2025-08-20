import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const MarketSpacesInfo = () => {
  const [marketSpaces, setMarketSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  const query = new URLSearchParams(useLocation().search);
  const floorId = query.get('floor');
  const navigate = useNavigate();

  // Get customer ID from localStorage (user object)
  const storedUser = localStorage.getItem('user');
  const customerId = storedUser ? JSON.parse(storedUser).id : null;

  const fetchMarketSpaces = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`http://localhost:8080/api/market-spaces/by-floor/${floorId}`);
      setMarketSpaces(response.data);
    } catch (err) {
      setError('Failed to fetch market spaces: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!floorId) {
      setError('Floor ID not provided.');
      setLoading(false);
      return;
    }
    fetchMarketSpaces();
  }, [floorId]);

  const todayISO = new Date().toISOString().split('T')[0];

  const openBookingForm = (space) => {
    setSelectedSpace(space);
    setBookingDate(todayISO);
    setStartDate('');
    setEndDate('');
    setQuantity(1);
    setBookingError('');
    setBookingSuccess('');
  };

  const closeBookingForm = () => {
    setSelectedSpace(null);
    setBookingError('');
    setBookingSuccess('');
    setBookingLoading(false);
  };

  const groupSpacesByType = (spaces) => {
  return spaces.reduce((acc, space) => {
    const { type, availableSpaces, totalSpaces, ...rest } = space;
    const isTaken = availableSpaces < totalSpaces;
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push({
      ...rest,
      availableSpaces,
      totalSpaces,
      isTaken,
    });
    return acc;
  }, {});
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');
    setBookingSuccess('');
    setBookingLoading(true);

    if (!bookingDate || !startDate || !endDate) {
      setBookingError('Please fill all date fields.');
      setBookingLoading(false);
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setBookingError('Start date cannot be after end date.');
      setBookingLoading(false);
      return;
    }

    const diffDays = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24);

    if (diffDays < 30) {
      setBookingError('The booking period must be at least 30 days.');
      setBookingLoading(false);
      return;
    }

    if (quantity < 1 || quantity > selectedSpace.availableSpaces) {
      setBookingError(`Quantity must be between 1 and ${selectedSpace.availableSpaces}`);
      setBookingLoading(false);
      return;
    }

    if (!customerId) {
      setBookingError('You must be logged in to make a booking.');
      setBookingLoading(false);
      return;
    }

    const bookingData = {
      customer: { id: customerId },  // <-- dynamically inserted from localStorage
      marketSpace: { id: selectedSpace.id },
      bookingDate,
      totalPrice: selectedSpace.price * quantity,
      status: 'PENDING',
      startDate,
      endDate,
      quantity,
      statusUpdatedAt: new Date().toISOString(),
    };

    try {
      await axios.post('http://localhost:8080/api/bookings', bookingData);
      setBookingSuccess('Booking successful!');
      await fetchMarketSpaces();
      // Refresh selectedSpace with updated availability info:
      const updatedSpace = marketSpaces.find(s => s.id === selectedSpace.id);
      if (updatedSpace) setSelectedSpace(updatedSpace);
      setTimeout(() => closeBookingForm(), 2000);
    } catch (err) {
      setBookingError('Booking failed: ' + err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1" style={{ backgroundColor: '#f8f9fa' }}>
          <div className="container py-5">
            <button className="btn btn-secondary mb-4" onClick={() => navigate(-1)}>
              &larr; Back
            </button>

            {loading && <div>Loading market spaces...</div>}
            {error && <div className="alert alert-danger">{error}</div>}
            {!loading && !error && marketSpaces.length === 0 && (
              <div>No market spaces found for this floor.</div>
            )}
            {!loading && !error && marketSpaces.length > 0 && (
              <>
                <h2>Market Spaces for Floor {floorId}</h2>
                <div className="row g-3 mt-3">
                  {marketSpaces.map(space => (
                    <div key={space.id} className="col-6 col-md-4 col-lg-3">
                      <div className="card h-100 shadow-sm" style={{ fontSize: '0.9rem' }}>
                        <img
                          src={space.image ? `data:image/jpeg;base64,${space.image}` : undefined}
                          className="card-img-top"
                          alt={space.title}
                          style={{ height: '140px', objectFit: 'cover' }}
                        />
                        <div className="card-body d-flex flex-column p-2">
                          <h6 className="card-title mb-1">{space.title}</h6>
                          <p className="card-text flex-grow-1 mb-1" style={{ fontSize: '0.85rem' }}>
                            Type: {space.type} <br />
                            Price: {space.price} <br />
                            Available: {space.availableSpaces}
                          </p>
                          <p
                            className={`badge ${space.available ? 'bg-success' : 'bg-danger'} mb-2`}
                            style={{ fontSize: '0.75rem' }}
                          >
                            {space.available ? 'Available' : 'Not Available'}
                          </p>
                          <button
                            className="btn btn-sm mt-auto"
                            disabled={!space.available}
                            style={{
                              backgroundColor: space.available ? '#0d6efd' : 'red',
                              borderColor: space.available ? '#0d6efd' : 'red',
                              color: 'white',
                              fontSize: '0.85rem',
                              padding: '0.25rem 0.5rem',
                            }}
                            onClick={() => openBookingForm(space)}
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {selectedSpace && (
              <div
                className="modal d-block"
                tabIndex={-1}
                role="dialog"
                style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
              >
                <div className="modal-dialog">
                  <div className="modal-content">
                    <form onSubmit={handleSubmit}>
                      <div className="modal-header">
                        <h5 className="modal-title">Book: {selectedSpace.title}</h5>
                        <button type="button" className="btn-close" onClick={closeBookingForm}></button>
                      </div>
                      <div className="modal-body">
                        {bookingError && <div className="alert alert-danger">{bookingError}</div>}
                        {bookingSuccess && <div className="alert alert-success">{bookingSuccess}</div>}

                        <div className="mb-3" style={{ display: 'none' }}>
                          <label htmlFor="bookingDate" className="form-label">
                            Booking Date
                          </label>
                          <input
                            type="date"
                            id="bookingDate"
                            className="form-control"
                            value={bookingDate}
                            onChange={(e) => setBookingDate(e.target.value)}
                            min={todayISO}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <label htmlFor="startDate" className="form-label">
                            Start Date
                          </label>
                          <input
                            type="date"
                            id="startDate"
                            className="form-control"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            min={todayISO}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <label htmlFor="endDate" className="form-label">
                            End Date
                          </label>
                          <input
                            type="date"
                            id="endDate"
                            className="form-control"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            min={startDate || todayISO}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <label htmlFor="quantity" className="form-label">
                            Quantity
                          </label>
                          <select
                            id="quantity"
                            className="form-select"
                            value={quantity}
                            onChange={(e) => setQuantity(Number(e.target.value))}
                          >
                            {[...Array(selectedSpace.availableSpaces).keys()].map((i) => (
                              <option key={i + 1} value={i + 1}>
                                {i + 1}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Show updated availability after successful booking */}
                        {bookingSuccess && (
                          <div className="alert alert-info mt-2" style={{ fontSize: '0.9rem' }}>
                            Remaining spaces: {selectedSpace.availableSpaces}
                          </div>
                        )}
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={closeBookingForm}>
                          Close
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={bookingLoading || bookingSuccess !== ''}>
                          {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
      <Footer />

      {/* Responsive tweaks: small inline style */}
      <style>{`
        @media (max-width: 576px) {
          .card {
            font-size: 0.8rem !important;
          }
          .card-img-top {
            height: 120px !important;
          }
          .btn-sm {
            font-size: 0.75rem !important;
            padding: 0.2rem 0.4rem !important;
          }
          .modal-content {
            font-size: 0.9rem;
          }
        }
      `}</style>
    </div>
  );
};

export default MarketSpacesInfo;
