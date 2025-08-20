import React, { useEffect, useState } from "react";
import axios from "axios";
import { Table, Button, Modal, Alert, Spinner, Badge } from "react-bootstrap";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ManageBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [currentBooking, setCurrentBooking] = useState(null);
    const [actionType, setActionType] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await axios.get("http://localhost:8080/api/bookings");
            setBookings(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to fetch bookings");
        } finally {
            setLoading(false);
        }
    };

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    const handleActionClick = (booking, action) => {
        setCurrentBooking(booking);
        setActionType(action);
        setShowModal(true);
    };

    const handleSubmitAction = async () => {
        if (!currentBooking) return;

        try {
            setLoading(true);
            let endpoint = `http://localhost:8080/api/bookings/${currentBooking.id}/${actionType}`;

            const response = await axios.post(endpoint);
            const updatedBooking = response.data;

            setBookings(prevBookings => 
                prevBookings.map(b => 
                    b.id === updatedBooking.id ? updatedBooking : b
                )
            );
            
            toast.success(`Booking successfully ${actionType}d!`);
            setShowModal(false);
            setError(null);

        } catch (err) {
            console.error(err);
            const errorMessage = err.response?.data?.message || `Failed to ${actionType} booking.`;
            setError(errorMessage);
            toast.error(errorMessage);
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
        return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
    };

    const getActionButton = (booking, action) => {
        // ✅ CORRECTED LOGIC: Show 'Approve' button only if booking status is PENDING
        if (action === "approve" && booking.status === "PENDING") {
            return (
                <Button
                    variant="success"
                    size="sm"
                    className="me-2 mb-2"
                    onClick={() => handleActionClick(booking, action)}
                    disabled={loading}
                    key={action}
                >
                    Approve
                </Button>
            );
        }

        // ✅ CORRECTED LOGIC: Show 'Cancel' button only if booking status is PENDING or APPROVED
        if (action === "cancel" && (booking.status === "PENDING" || booking.status === "APPROVED")) {
            return (
                <Button
                    variant="danger"
                    size="sm"
                    className="me-2 mb-2"
                    onClick={() => handleActionClick(booking, action)}
                    disabled={loading}
                    key={action}
                >
                    Cancel
                </Button>
            );
        }

        return null;
    };


    const formatDate = (dateString) => {
        if (!dateString) return "";
        return new Date(dateString).toLocaleDateString();
    };

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header toggleSidebar={toggleSidebar} />
            <div className="d-flex flex-grow-1">
                <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
                <div className="container-fluid mt-4">
                    <h2 className="mb-4">
                        <i className="bi bi-calendar-check me-2"></i>Booking Management
                    </h2>
                    {error && (
                        <Alert variant="danger" onClose={() => setError(null)} dismissible>
                            {error}
                        </Alert>
                    )}
                    {loading ? (
                        <div className="text-center my-5">
                            <Spinner animation="border" role="status" />
                            <p className="mt-2">Loading bookings...</p>
                        </div>
                    ) : (
                        <div className="card shadow-sm">
                            <div className="card-body table-responsive">
                                <Table striped bordered hover>
                                    <thead className="table-dark">
                                        <tr>
                                            <th>ID</th>
                                            <th>Customer</th>
                                            <th>Market Space</th>
                                            <th>Space Type</th>
                                            <th>Space Number</th>
                                            <th>Dates</th>
                                            <th>Quantity</th>
                                            <th>Total Price</th>
                                            <th>Status</th>
                                            <th>Image</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {bookings.length > 0 ? (
                                            bookings.map((booking) => (
                                                <tr key={booking.id}>
                                                    <td>#{booking.id}</td>
                                                    <td>{booking.customer?.fullName || "N/A"}</td>
                                                    <td>{booking.marketSpace?.title || "N/A"}</td>
                                                    <td>{booking.marketSpace?.type || "N/A"}</td>
                                                    <td>{booking.marketSpace?.space_number || "N/A"}</td>
                                                    <td>
                                                        {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                                                    </td>
                                                    <td>{booking.quantity}</td>
                                                    <td>{booking.totalPrice.toLocaleString()} TZS</td>
                                                    <td>{getStatusBadge(booking.status)}</td>
                                                    <td style={{ maxWidth: 100 }}>
                                                        {booking.marketSpace?.image ? (
                                                            <img
                                                                alt="space"
                                                                src={`data:image/jpeg;base64,${booking.marketSpace.image}`}
                                                                style={{ maxWidth: "100%", height: "auto", borderRadius: 4 }}
                                                            />
                                                        ) : (
                                                            <span>No Image</span>
                                                        )}
                                                    </td>
                                                    <td>
                                                        {getActionButton(booking, "approve")}
                                                        {getActionButton(booking, "cancel")}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={9} className="text-center py-4 text-muted">
                                                    <i className="bi bi-calendar-x fs-1"></i>
                                                    <p className="mt-2">No bookings found.</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {/* Modal for Approve / Cancel */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <i
                            className={`bi ${
                                actionType === "approve"
                                    ? "bi-check-circle-fill text-success"
                                    : "bi-exclamation-triangle-fill text-warning"
                            } me-2`}
                        />
                        {actionType === "approve" && "Approve Booking"}
                        {actionType === "cancel" && "Cancel Booking"}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {actionType === "approve" && (
                        <p>Are you sure you want to approve this booking?</p>
                    )}
                    {actionType === "cancel" && (
                        <p>Are you sure you want to cancel this booking?</p>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        <i className="bi bi-x-lg me-1"></i> Close
                    </Button>
                    <Button
                        variant={actionType === "approve" ? "success" : "danger"}
                        onClick={handleSubmitAction}
                        disabled={loading}
                    >
                        {loading ? (
                            <Spinner as="span" animation="border" size="sm" role="status" />
                        ) : (
                            <>
                                <i
                                    className={`bi ${
                                        actionType === "approve" ? "bi-check-lg" : "bi-trash"
                                    } me-1`}
                                />
                                {actionType.charAt(0).toUpperCase() + actionType.slice(1)}
                            </>
                        )}
                    </Button>
                </Modal.Footer>
            </Modal>
            <Footer />
            <ToastContainer position="top-right" autoClose={2000} />
        </div>
    );
};

export default ManageBookings;