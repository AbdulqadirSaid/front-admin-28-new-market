import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Modal, Button, Badge, Form, Table, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = '/api/bookings';
const MARKET_SPACES_URL = '/api/market-spaces';

const formatDisplayDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
};

const ManageBookings = () => {
  // State management
  const [bookings, setBookings] = useState([]);
  const [marketSpaces, setMarketSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filter and sort states
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({
    key: 'bookingDate',
    direction: 'desc'
  });

  // Modal states
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  
  // New booking form state
  const [newBooking, setNewBooking] = useState({
    marketSpaceId: '',
    customerName: '',
    customerEmail: '',
    startDate: '',
    endDate: '',
    quantity: 1,
    totalPrice: 0
  });

  // Get current user from localStorage
  const currentUser = JSON.parse(localStorage.getItem('user')) || {};
  const ownerId = currentUser.id;

  // Fetch market spaces owned by the current user
  const fetchMarketSpaces = useCallback(async () => {
    try {
      const response = await axios.get(MARKET_SPACES_URL);
      const ownerSpaces = response.data.filter(space => 
        space.owner && space.owner.id === ownerId
      );
      setMarketSpaces(ownerSpaces);
    } catch (err) {
      setError('Failed to fetch market spaces');
      console.error(err);
    }
  }, [ownerId]);

  // Fetch bookings for the owner's market spaces
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(API_URL);
      const ownerSpaceIds = marketSpaces.map(space => space.id);
      const ownerBookings = response.data.filter(booking => 
        booking.marketSpace && ownerSpaceIds.includes(booking.marketSpace.id)
      );
      setBookings(ownerBookings);
    } catch (err) {
      setError('Failed to fetch bookings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [marketSpaces]);

  // Initial data loading
  useEffect(() => {
    if (ownerId) {
      fetchMarketSpaces();
    }
  }, [ownerId, fetchMarketSpaces]);

  useEffect(() => {
    if (marketSpaces.length > 0) {
      fetchBookings();
    }
  }, [marketSpaces, fetchBookings]);

  // Calculate total price for new booking
  const calculateTotalPrice = (startDate, endDate, quantity, price) => {
    if (startDate && endDate && price) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
      return days * quantity * price;
    }
    return 0;
  };

  // Handle form changes for new booking
  const handleNewBookingChange = (e) => {
    const { name, value } = e.target;
    setNewBooking(prev => {
      const updated = { ...prev, [name]: value };
      
      // Recalculate total price when relevant fields change
      if (name === 'marketSpaceId' || name === 'startDate' || name === 'endDate' || name === 'quantity') {
        const space = marketSpaces.find(s => s.id === parseInt(updated.marketSpaceId));
        const price = space ? space.price : 0;
        updated.totalPrice = calculateTotalPrice(
          updated.startDate,
          updated.endDate,
          parseInt(updated.quantity) || 0,
          price
        );
      }
      
      return updated;
    });
  };

  // Create new booking
  const handleCreateBooking = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        marketSpace: { id: parseInt(newBooking.marketSpaceId) },
        customer: {
          name: newBooking.customerName,
          email: newBooking.customerEmail
        },
        startDate: newBooking.startDate,
        endDate: newBooking.endDate,
        quantity: parseInt(newBooking.quantity),
        totalPrice: newBooking.totalPrice,
        status: 'APPROVED'
      };

      const response = await axios.post(API_URL, payload);
      setBookings(prev => [response.data, ...prev]);
      setShowCreateModal(false);
      resetNewBookingForm();
    } catch (err) {
      alert('Failed to create booking: ' + (err.response?.data?.message || err.message));
    }
  };

  // Reset new booking form
  const resetNewBookingForm = () => {
    setNewBooking({
      marketSpaceId: '',
      customerName: '',
      customerEmail: '',
      startDate: '',
      endDate: '',
      quantity: 1,
      totalPrice: 0
    });
  };

  // Update booking status
  const updateBookingStatus = async (bookingId, newStatus) => {
    try {
      const response = await axios.put(`${API_URL}/${bookingId}`, { status: newStatus });
      setBookings(prev => prev.map(booking => 
        booking.id === bookingId ? response.data : booking
      ));
      if (selectedBooking?.id === bookingId) {
        setSelectedBooking(response.data);
      }
    } catch (err) {
      alert('Failed to update booking status: ' + (err.response?.data?.message || err.message));
    }
  };

  // Sort bookings
  const sortedBookings = useMemo(() => {
    const sortableBookings = [...bookings];
    if (sortConfig.key) {
      sortableBookings.sort((a, b) => {
        // Handle nested properties
        const aValue = sortConfig.key.includes('.') 
          ? sortConfig.key.split('.').reduce((o, i) => o[i], a)
          : a[sortConfig.key];
        
        const bValue = sortConfig.key.includes('.') 
          ? sortConfig.key.split('.').reduce((o, i) => o[i], b)
          : b[sortConfig.key];

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableBookings;
  }, [bookings, sortConfig]);

  // Filter bookings by status and search term
  const filteredBookings = useMemo(() => {
    return sortedBookings.filter(booking => {
      const matchesStatus = filterStatus === 'ALL' || 
        booking.status.toUpperCase() === filterStatus.toUpperCase();
      
      const matchesSearch = !searchTerm || 
        (booking.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (booking.marketSpace?.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (booking.id.toString().includes(searchTerm));
      
      return matchesStatus && matchesSearch;
    });
  }, [sortedBookings, filterStatus, searchTerm]);

  // Handle sort request
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Get badge color based on status
  const getStatusBadge = (status) => {
    switch (status.toUpperCase()) {
      case 'PENDING': return 'warning';
      case 'APPROVED': return 'success';
      case 'REJECTED': return 'danger';
      case 'COMPLETED': return 'primary';
      default: return 'secondary';
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole={currentUser.role} />
        <main className="flex-grow-1 p-3">
          <div className="card shadow-sm">
            <div className="card-header bg-white d-flex justify-content-between align-items-center">
              <h3 className="mb-0">Manage Bookings</h3>
              <Button 
                variant="primary" 
                onClick={() => setShowCreateModal(true)}
              >
                <i className="bi bi-plus-lg me-2"></i>Create Booking
              </Button>
            </div>
            
            <div className="card-body">
              {/* Filters */}
              <div className="row mb-3">
                <div className="col-md-4">
                  <Form.Control
                    type="text"
                    placeholder="Search bookings..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <Form.Select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="COMPLETED">Completed</option>
                  </Form.Select>
                </div>
                <div className="col-md-2">
                  <Button 
                    variant="outline-secondary" 
                    onClick={fetchBookings}
                    disabled={loading}
                  >
                    <i className="bi bi-arrow-clockwise"></i> Refresh
                  </Button>
                </div>
              </div>

              {/* Loading and error states */}
              {loading && (
                <div className="text-center my-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-2">Loading bookings...</p>
                </div>
              )}

              {error && (
                <Alert variant="danger" className="my-3">
                  {error}
                </Alert>
              )}

              {/* Bookings table */}
              {!loading && !error && (
                <div className="table-responsive">
                  <Table striped bordered hover>
                    <thead>
                      <tr>
                        <th onClick={() => requestSort('id')}>
                          ID {sortConfig.key === 'id' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => requestSort('customer.name')}>
                          Customer {sortConfig.key === 'customer.name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => requestSort('marketSpace.name')}>
                          Market Space {sortConfig.key === 'marketSpace.name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => requestSort('startDate')}>
                          Dates {sortConfig.key === 'startDate' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => requestSort('totalPrice')}>
                          Amount {sortConfig.key === 'totalPrice' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => requestSort('status')}>
                          Status {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.length > 0 ? (
                        filteredBookings.map(booking => (
                          <tr key={booking.id}>
                            <td>B-{booking.id.toString().padStart(3, '0')}</td>
                            <td>
                              <div>{booking.customer?.name || 'N/A'}</div>
                              <small className="text-muted">{booking.customer?.email}</small>
                            </td>
                            <td>{booking.marketSpace?.name || 'N/A'}</td>
                            <td>
                              <div>{formatDisplayDate(booking.startDate)}</div>
                              <div>to {formatDisplayDate(booking.endDate)}</div>
                            </td>
                            <td>TZS {booking.totalPrice?.toLocaleString()}</td>
                            <td>
                              <Badge bg={getStatusBadge(booking.status)}>
                                {booking.status}
                              </Badge>
                            </td>
                            <td>
                              <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setShowDetailModal(true);
                                }}
                              >
                                <i className="bi bi-eye"></i> View
                              </Button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="text-center py-4">
                            No bookings found matching your criteria
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      <Footer />

      {/* Booking Detail Modal */}
      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            Booking Details: B-{selectedBooking?.id.toString().padStart(3, '0')}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedBooking && (
            <div className="container-fluid">
              <div className="row mb-3">
                <div className="col-md-6">
                  <h5>Customer Information</h5>
                  <div className="card bg-light p-3">
                    <div className="fw-bold">{selectedBooking.customer?.name || 'N/A'}</div>
                    <div className="text-muted">{selectedBooking.customer?.email}</div>
                  </div>
                </div>
                <div className="col-md-6">
                  <h5>Market Space</h5>
                  <div className="card bg-light p-3">
                    <div className="fw-bold">{selectedBooking.marketSpace?.name || 'N/A'}</div>
                    <div className="text-muted">{selectedBooking.marketSpace?.type}</div>
                  </div>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <h5>Booking Period</h5>
                  <div className="card bg-light p-3">
                    <div>
                      <span className="fw-bold">From:</span> {formatDisplayDate(selectedBooking.startDate)}
                    </div>
                    <div>
                      <span className="fw-bold">To:</span> {formatDisplayDate(selectedBooking.endDate)}
                    </div>
                    <div className="small text-muted mt-2">
                      <i className="bi bi-calendar me-1"></i>
                      Booked on {formatDisplayDate(selectedBooking.bookingDate)}
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <h5>Payment Details</h5>
                  <div className="card bg-light p-3">
                    <div>
                      <span className="fw-bold">Quantity:</span> {selectedBooking.quantity}
                    </div>
                    <div>
                      <span className="fw-bold">Total Price:</span> TZS {selectedBooking.totalPrice?.toLocaleString()}
                    </div>
                    <div className="mt-2">
                      <span className="fw-bold">Status:</span>{' '}
                      <Badge bg={getStatusBadge(selectedBooking.status)}>
                        {selectedBooking.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {selectedBooking.status === 'PENDING' && (
                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button 
                    variant="success" 
                    onClick={() => updateBookingStatus(selectedBooking.id, 'APPROVED')}
                  >
                    <i className="bi bi-check-circle me-2"></i> Approve
                  </Button>
                  <Button 
                    variant="danger" 
                    onClick={() => updateBookingStatus(selectedBooking.id, 'REJECTED')}
                  >
                    <i className="bi bi-x-circle me-2"></i> Reject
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

      {/* Create Booking Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create New Booking</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateBooking}>
          <Modal.Body>
            <div className="row mb-3">
              <div className="col-md-6">
                <Form.Group controlId="marketSpaceId">
                  <Form.Label>Market Space</Form.Label>
                  <Form.Select
                    name="marketSpaceId"
                    value={newBooking.marketSpaceId}
                    onChange={handleNewBookingChange}
                    required
                  >
                    <option value="">Select a market space</option>
                    {marketSpaces.map(space => (
                      <option key={space.id} value={space.id}>
                        {space.name} (TZS {space.price?.toLocaleString()}/day)
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group controlId="quantity">
                  <Form.Label>Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    name="quantity"
                    min="1"
                    value={newBooking.quantity}
                    onChange={handleNewBookingChange}
                    required
                  />
                </Form.Group>
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <Form.Group controlId="startDate">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="startDate"
                    value={newBooking.startDate}
                    onChange={handleNewBookingChange}
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group controlId="endDate">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="endDate"
                    value={newBooking.endDate}
                    onChange={handleNewBookingChange}
                    required
                    min={newBooking.startDate}
                  />
                </Form.Group>
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <Form.Group controlId="customerName">
                  <Form.Label>Customer Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="customerName"
                    value={newBooking.customerName}
                    onChange={handleNewBookingChange}
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group controlId="customerEmail">
                  <Form.Label>Customer Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="customerEmail"
                    value={newBooking.customerEmail}
                    onChange={handleNewBookingChange}
                    required
                  />
                </Form.Group>
              </div>
            </div>

            <div className="alert alert-info">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Total Amount</h5>
                <h4 className="mb-0">TZS {newBooking.totalPrice.toLocaleString()}</h4>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Booking
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default ManageBookings;