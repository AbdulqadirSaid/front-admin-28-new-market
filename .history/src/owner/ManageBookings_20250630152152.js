import React, { useState, useEffect, useMemo } from 'react';
import { Modal, Button } from 'react-bootstrap';
import axios from 'axios';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = '/api/bookings';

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('requestDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(API_URL);
      setBookings(response.data);
    } catch (err) {
      setError('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const sortedAndFilteredBookings = useMemo(() => {
    let tempBookings = [...bookings];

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
  }, [bookings, searchTerm, filterStatus, sortBy, sortOrder]);

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowDetailModal(true);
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
        return 'bg-danger';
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
              Review, approve, or reject booking requests for your market stalls.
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
                <h4 className="mb-2 text-dark text-center fw-bold">
                  <i className="bi bi-list-columns-reverse me-2"></i>All Bookings ({sortedAndFilteredBookings.length})
                </h4>

                <div className="row mb-3 g-2 justify-content-center">
                  <div className="col-md-5 col-lg-4">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Search..."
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
                            Market {getSortIcon('marketSpace.name')}
                          </th>
                          <th scope="col" onClick={() => handleSort('stallNumber')} style={{ cursor: 'pointer' }}>
                            Stall {getSortIcon('stallNumber')}
                          </th>
                          <th scope="col" onClick={() => handleSort('customerName')} style={{ cursor: 'pointer' }}>
                            Customer {getSortIcon('customerName')}
                          </th>
                          <th scope="col" onClick={() => handleSort('productCategory')} style={{ cursor: 'pointer' }}>
                            Category {getSortIcon('productCategory')}
                          </th>
                          <th scope="col" onClick={() => handleSort('bookingDate')} style={{ cursor: 'pointer' }}>
                            Book Date {getSortIcon('bookingDate')}
                          </th>
                          <th scope="col" onClick={() => handleSort('totalPrice')} style={{ cursor: 'pointer' }}>
                            Price (Tsh) {getSortIcon('totalPrice')}
                          </th>
                          <th scope="col" onClick={() => handleSort('quantity')} style={{ cursor: 'pointer' }}>
                            Quantity {getSortIcon('quantity')}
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
                            <td>{booking.id}</td>
                            <td>{booking.marketSpace?.name || 'N/A'}</td>
                            <td>{booking.stallNumber}</td>
                            <td>{booking.customerName}</td>
                            <td>{booking.productCategory}</td>
                            <td>{formatDate(booking.bookingDate)}</td>
                            <td>{booking.totalPrice?.toLocaleString('en-TZ')}</td>
                            <td>{booking.quantity}</td>
                            <td>
                              <span className={`badge ${getStatusBadgeClass(booking.status)}`}>
                                {booking.status}
                              </span>
                            </td>
                            <td>
                              <button
                                className="btn btn-outline-primary btn-sm"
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

      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg" centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title><i className="bi bi-info-circle me-2"></i>Booking Details: {selectedBooking?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedBooking && (
            <div className="container-fluid small">
              <div className="row mb-2">
                <div className="col-md-6">
                  <strong>Market Name:</strong> <p className="mb-0">{selectedBooking.marketSpace?.name || 'N/A'}</p>
                </div>
                <div className="col-md-6">
                  <strong>Stall Number:</strong> <p className="mb-0">{selectedBooking.stallNumber}</p>
                </div>
              </div>
              <div className="row mb-2">
                <div className="col-md-6">
                  <strong>Customer Name:</strong> <p className="mb-0">{selectedBooking.customerName}</p>
                </div>
                <div className="col-md-6">
                  <strong>Product Category:</strong> <p className="mb-0">{selectedBooking.productCategory}</p>
                </div>
              </div>
              <div className="row mb-2">
                <div className="col-md-6">
                  <strong>Booking Date:</strong> <p className="mb-0">{formatDate(selectedBooking.bookingDate)}</p>
                </div>
                <div className="col-md-6">
                  <strong>Duration:</strong> <p className="mb-0">{selectedBooking.duration}</p>
                </div>
              </div>
              <div className="row mb-2">
                <div className="col-md-6">
                  <strong>Total Price:</strong> <p className="mb-0">Tsh {selectedBooking.totalPrice?.toLocaleString('en-TZ')}</p>
                </div>
                <div className="col-md-6">
                  <strong>Quantity:</strong> <p className="mb-0">{selectedBooking.quantity}</p>
                </div>
              </div>
              <div className="row mb-2">
                <div className="col-md-6">
                  <strong>Status:</strong> <p className="mb-0"><span className={`badge ${getStatusBadgeClass(selectedBooking.status)}`}>{selectedBooking.status}</span></p>
                </div>
                <div className="col-md-6">
                  <strong>Request Date:</strong> <p className="mb-0">{formatDate(selectedBooking.requestDate)}</p>
                </div>
              </div>
              <div className="row mb-2">
                <div className="col-md-6">
                  <strong>Customer Contact:</strong> <p className="mb-0">{selectedBooking.customerContact || 'N/A'}</p>
                </div>
              </div>
              <div className="mb-2">
                <strong>Notes:</strong> <p className="alert alert-secondary py-1 mb-0">{selectedBooking.notes || 'No specific notes from customer.'}</p>
              </div>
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
