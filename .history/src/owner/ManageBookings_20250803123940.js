import React, { useEffect, useState } from "react";
import axios from "axios";
import { Table, Button, Modal, Form, Alert, Spinner, Badge } from "react-bootstrap";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const BookingManagementPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [actionType, setActionType] = useState("");
  const [reason, setReason] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchPendingBookings();
  }, []);

  const fetchPendingBookings = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8080/api/bookings/status/pending");
      setBookings(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch bookings");
      setLoading(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleActionClick = (booking, action) => {
    setCurrentBooking(booking);
    setActionType(action);
    setShowModal(true);
  };

const handleSubmitAction = async () => {
  try {
    setLoading(true);
    let endpoint = "";
    let data = {};
    let config = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}` // Add if using auth
      }
    };

    switch (actionType) {
      case "approve":
        endpoint = `http://localhost:8080/api/bookings/${currentBooking.id}/approve`;
        data = { adminNotes: reason };
        break;
      case "reject":
        endpoint = `http://localhost:8080/api/bookings/${currentBooking.id}/reject`;
        data = { rejectionReason: reason };
        break;
      case "cancel":
        endpoint = `http://localhost:8080/api/bookings/${currentBooking.id}/cancel`;
        data = {};
        break;
      default:
        break;
    }

    const response = await axios.post(endpoint, data, config);
    
    if (response.status === 200) {
      setSuccessMessage(`Booking successfully ${actionType}d!`);
      fetchPendingBookings();
      setShowModal(false);
      setReason("");
    }
  } catch (err) {
    console.error("Error details:", err.response);
    setError(err.response?.data?.message || 
             err.response?.data?.error || 
             `Failed to ${actionType} booking. Server responded with ${err.response?.status}`);
  } finally {
    setLoading(false);
  }
};

  const getStatusBadge = (status) => {
    const variants = {
      PENDING: "warning",
      APPROVED: "success",
      REJECTED: "danger",
      CANCELLED: "secondary",
    };
    return <Badge bg={variants[status]}>{status}</Badge>;
  };

  const getActionButton = (booking, action) => {
    const variants = {
      approve: { variant: "success", text: "Approve" },
      reject: { variant: "danger", text: "Reject" },
      cancel: { variant: "warning", text: "Cancel" },
    };

    return (
      <Button
        variant={variants[action].variant}
        size="sm"
        className="me-2 mb-2"
        onClick={() => handleActionClick(booking, action)}
        disabled={loading}
      >
        {variants[action].text}
      </Button>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header toggleSidebar={toggleSidebar} />
      
      <div className="d-flex flex-grow-1">
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
        
        <div className="container-fluid mt-4">
          <div className="row">
            <div className="col-md-12">
              <h2 className="mb-4">
                <i className="bi bi-calendar-check me-2"></i>Booking Management
              </h2>

              {error && (
                <Alert variant="danger" onClose={() => setError(null)} dismissible>
                  {error}
                </Alert>
              )}

              {successMessage && (
                <Alert variant="success" onClose={() => setSuccessMessage("")} dismissible>
                  {successMessage}
                </Alert>
              )}

              {loading ? (
                <div className="text-center my-5">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                  <p className="mt-2">Loading bookings...</p>
                </div>
              ) : (
                <div className="card shadow-sm">
                  <div className="card-body">
                    <div className="table-responsive">
                      <Table striped bordered hover>
                        <thead className="table-dark">
                          <tr>
                            <th>ID</th>
                            <th>Customer</th>
                            <th>Market Space</th>
                            <th>Dates</th>
                            <th>Qty</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bookings.length > 0 ? (
                            bookings.map((booking) => (
                              <tr key={booking.id}>
                                <td>#{booking.id}</td>
                                <td>{booking.customer?.name || "N/A"}</td>
                                <td>{booking.marketSpace?.name || "N/A"}</td>
                                <td>
                                  {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                                </td>
                                <td>{booking.quantity}</td>
                                <td>${booking.totalPrice.toFixed(2)}</td>
                                <td>{getStatusBadge(booking.status)}</td>
                                <td>
                                  {getActionButton(booking, "approve")}
                                  {getActionButton(booking, "reject")}
                                  {getActionButton(booking, "cancel")}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="8" className="text-center py-4">
                                <i className="bi bi-calendar-x fs-1 text-muted"></i>
                                <p className="mt-2">No pending bookings found</p>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Confirmation Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            <i
              className={`bi ${
                actionType === "approve"
                  ? "bi-check-circle-fill text-success"
                  : actionType === "reject"
                  ? "bi-x-circle-fill text-danger"
                  : "bi-exclamation-triangle-fill text-warning"
              } me-2`}
            ></i>
            {actionType === "approve" && "Approve Booking"}
            {actionType === "reject" && "Reject Booking"}
            {actionType === "cancel" && "Cancel Booking"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {actionType === "approve" && (
            <Form.Group controlId="approveReason">
              <Form.Label>Approval Notes (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter any notes about this approval..."
              />
            </Form.Group>
          )}

          {actionType === "reject" && (
            <Form.Group controlId="rejectReason">
              <Form.Label>Rejection Reason*</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please specify the reason for rejection..."
              />
            </Form.Group>
          )}

          {actionType === "cancel" && (
            <div className="text-center">
              <i className="bi bi-exclamation-triangle fs-1 text-warning mb-3"></i>
              <p>Are you sure you want to cancel this booking?</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            <i className="bi bi-x-lg me-1"></i> Close
          </Button>
          <Button
            variant={
              actionType === "approve"
                ? "success"
                : actionType === "reject"
                ? "danger"
                : "warning"
            }
            onClick={handleSubmitAction}
            disabled={actionType === "reject" && !reason.trim()}
          >
            {loading ? (
              <Spinner as="span" size="sm" animation="border" role="status" />
            ) : (
              <>
                <i
                  className={`bi ${
                    actionType === "approve"
                      ? "bi-check-lg"
                      : actionType === "reject"
                      ? "bi-x-lg"
                      : "bi-trash"
                  } me-1`}
                ></i>
                {actionType === "approve"
                  ? "Approve"
                  : actionType === "reject"
                  ? "Reject"
                  : "Cancel"}
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      <Footer />
    </div>
  );
};

export default BookingManagementPage;