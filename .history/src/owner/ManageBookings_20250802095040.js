import React, { useState, useEffect, useMemo } from 'react';
import { Modal, Button } from 'react-bootstrap';
import axios from 'axios';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = '/api/bookings';
const MARKET_SPACES_URL = '/api/market-spaces/owner';

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [marketSpaces, setMarketSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('requestDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [selectedMarketSpace, setSelectedMarketSpace] = useState('All');

  // Get owner ID from logged in user
  const ownerId = localStorage.getItem('user') 
    ? JSON.parse(localStorage.getItem('user')).id 
    : null;

  const fetchMarketSpaces = async () => {
    try {
      const response = await axios.get(`${MARKET_SPACES_URL}/${ownerId}`);
      setMarketSpaces(response.data);
    } catch (err) {
      setError('Failed to fetch market spaces');
    }
  };

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(API_URL);
      // Filter bookings to only include those for this owner's market spaces
      const ownerMarketSpaceIds = marketSpaces.map(ms => ms.id);
      const filteredBookings = response.data.filter(booking => 
        ownerMarketSpaceIds.includes(booking.marketSpace?.id)
      );
      setBookings(filteredBookings);
    } catch (err) {
      setError('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ownerId) {
      fetchMarketSpaces();
    }
  }, [ownerId]);

  useEffect(() => {
    if (marketSpaces.length > 0) {
      fetchBookings();
    }
  }, [marketSpaces]);

  const sortedAndFilteredBookings = useMemo(() => {
    let tempBookings = [...bookings];

    // Market space filter
    if (selectedMarketSpace !== 'All') {
      tempBookings = tempBookings.filter(
        booking => booking.marketSpace?.id === parseInt(selectedMarketSpace)
      );
    }

    // Search filter
    if (searchTerm) {
      tempBookings = tempBookings.filter(booking =>
        (booking.marketSpace?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.customerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.stallNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.productCategory || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.id?.toString() || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus !== 'All') {
      tempBookings = tempBookings.filter(booking => booking.status === filterStatus);
    }

    // Sort
    tempBookings.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      if (sortBy === 'totalPrice') {
        return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
      }
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return tempBookings;
  }, [bookings, searchTerm, filterStatus, sortBy, sortOrder, selectedMarketSpace]);

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowDetailModal(true);
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!selectedBooking) return;
    
    try {
      const updatedBooking = { ...selectedBooking, status: newStatus };
      await axios.put(`${API_URL}/${selectedBooking.id}`, updatedBooking);
      
      setBookings(prev => prev.map(b => 
        b.id === selectedBooking.id ? updatedBooking : b
      ));
      setSelectedBooking(updatedBooking);
      alert(`Booking status updated to ${newStatus}`);
    } catch (err) {
      alert('Failed to update booking status');
    }
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-warning text-dark';
      case 'Approved':
        return 'bg-success';
      case 'Rejected':
      case 'Cancelled':
        return 'bg-danger';
      case 'Completed':
        return 'bg-primary';
      default:
        return 'bg-secondary';
    }
  };

  const getSortIcon = (column) => {
    if (sortBy === column) {
      return sortOrder === 'asc' ? <i className="bi bi-sort-down ms-1"></i> : <i className="bi bi-sort-up ms-1"></i>;
    }
    return <i className="bi bi-filter ms-1 text-muted"></i>;
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 overflow-auto p-3">
          <div className="card shadow-lg p-3 bg-white rounded-4">
            <h3 className="mb-2 text-primary text-center fw-bold">
              <i className="bi bi-calendar-check me-2"></i>Manage Stall Bookings
            </h3>
            <p className="mb-3 text-muted text-center small">
              Review and manage bookings for your market stalls
            </p>

            {loading && (
              <div className="d-flex justify-content-center my-3">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="alert alert-danger my-3" role="alert">
                {error}
              </div>
            )}

            {!loading && !error && (
              <>
                <div className="row mb-3 g-2 justify-content-center">
                  <div className="col-md-4 col-lg-3">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Search bookings..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="col-md-3 col-lg-2">
                    <select
                      className="form-select form-select-sm"
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <option value="All">All Statuses</option>
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  <div className="col-md-3 col-lg-2">
                    <select
                      className="form-select form-select-sm"
                      value={selectedMarketSpace}
                      onChange={(e) => setSelectedMarketSpace(e.target.value)}
                    >
                      <option value="All">All Market Spaces</option>
                      {marketSpaces.map(space => (
                        <option key={space.id} value={space.id}>
                          {space.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {sortedAndFilteredBookings.length === 0 ? (
                  <div className="alert alert-info text-center my-3 py-2" role="alert">
                    No bookings found matching your criteria.
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover table-striped align-middle table-sm">
                      <thead className="table-light">
                        <tr>
                          <th scope="col" onClick={() => handleSort('id')} style={{ cursor: 'pointer' }}>
                            Booking ID {getSortIcon('id')}
                          </th>
                          <th scope="col" onClick={() => handleSort('marketSpace.name')} style={{ cursor: 'pointer' }}>
                            Market Space {getSortIcon('marketSpace.name')}
                          </th>
                          <th scope="col" onClick={() => handleSort('customerName')} style={{ cursor: 'pointer' }}>
                            Customer {getSortIcon('customerName')}
                          </th>
                          <th scope="col" onClick={() => handleSort('startDate')} style={{ cursor: 'pointer' }}>
                            Dates {getSortIcon('startDate')}
                          </th>
                          <th scope="col" onClick={() => handleSort('totalPrice')} style={{ cursor: 'pointer' }}>
                            Price (Tsh) {getSortIcon('totalPrice')}
                          </th>
                          <th scope="col" onClick={() => handleSort('status')} style={{ cursor: 'pointer' }}>
                            Status {getSortIcon('status')}
                          </th>
                          <th scope="col">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedAndFilteredBookings.map((booking) => (
                          <tr key={booking.id}>
                            <td>B-{String(booking.id).padStart(3, '0')}</td>
                            <td>{booking.marketSpace?.name || 'N/A'}</td>
                            <td>{booking.customerName}</td>
                            <td>
                              {formatDate(booking.startDate)} to {formatDate(booking.endDate)}
                            </td>
                            <td>{booking.totalPrice?.toLocaleString('en-TZ')}</td>
                            <td>
                              <span className={`badge ${getStatusBadgeClass(booking.status)}`}>
                                {booking.status}
                              </span>
                            </td>
                            <td>
                              <button
                                className="btn btn-outline-primary btn-sm me-1"
                                onClick={() => handleViewDetails(booking)}
                              >
                                <i className="bi bi-eye"></i>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
      <Footer />

      {/* Booking Detail Modal */}
      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg" centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>
            <i className="bi bi-info-circle me-2"></i>
            Booking Details: B-{String(selectedBooking?.id).padStart(3, '0')}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedBooking && (
            <div className="container-fluid small">
              <div className="row mb-3">
                <div className="col-md-6">
                  <strong>Market Space:</strong> 
                  <p className="mb-0">{selectedBooking.marketSpace?.name || 'N/A'}</p>
                </div>
                <div className="col-md-6">
                  <strong>Customer:</strong> 
                  <p className="mb-0">{selectedBooking.customerName}</p>
                </div>
              </div>
              
              <div className="row mb-3">
                <div className="col-md-6">
                  <strong>Booking Period:</strong> 
                  <p className="mb-0">
                    {formatDate(selectedBooking.startDate)} to {formatDate(selectedBooking.endDate)}
                  </p>
                </div>
                <div className="col-md-6">
                  <strong>Total Price:</strong> 
                  <p className="mb-0">Tsh {selectedBooking.totalPrice?.toLocaleString('en-TZ')}</p>
                </div>
              </div>
              
              <div className="row mb-3">
                <div className="col-md-6">
                  <strong>Status:</strong> 
                  <p className="mb-0">
                    <span className={`badge ${getStatusBadgeClass(selectedBooking.status)}`}>
                      {selectedBooking.status}
                    </span>
                  </p>
                </div>
                <div className="col-md-6">
                  <strong>Booking Date:</strong> 
                  <p className="mb-0">{formatDate(selectedBooking.requestDate)}</p>
                </div>
              </div>
              
              <div className="row mb-3">
                <div className="col-md-6">
                  <strong>Customer Contact:</strong> 
                  <p className="mb-0">{selectedBooking.customerContact || 'N/A'}</p>
                </div>
                <div className="col-md-6">
                  <strong>Quantity:</strong> 
                  <p className="mb-0">{selectedBooking.quantity}</p>
                </div>
              </div>
              
              <div className="mb-3">
                <strong>Notes:</strong> 
                <p className="alert alert-secondary py-1 mb-0">
                  {selectedBooking.notes || 'No additional notes provided.'}
                </p>
              </div>
              
              {selectedBooking.status === 'Pending' && (
                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button 
                    variant="success" 
                    onClick={() => handleStatusUpdate('Approved')}
                  >
                    <i className="bi bi-check-circle me-2"></i>Approve
                  </Button>
                  <Button 
                    variant="danger" 
                    onClick={() => handleStatusUpdate('Rejected')}
                  >
                    <i className="bi bi-x-circle me-2"></i>Reject
                  </Button>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ManageBookings;