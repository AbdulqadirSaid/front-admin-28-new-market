import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_BASE_URL = "http://localhost:8080/api";

const BookingInfo = () => {
  // Get customer ID from localStorage
  const storedUser = localStorage.getItem("user");
  const customerId = storedUser ? JSON.parse(storedUser).id : null;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBookingId, setSelectedBookingId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!customerId) {
        setError("User not logged in.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);

        const bookingsResponse = await axios.get(`${API_BASE_URL}/bookings`);
        // Filter bookings by dynamic customerId
        const filteredBookings = bookingsResponse.data.filter(
          (booking) => booking.customer?.id === customerId
        );
        setBookings(filteredBookings);
      } catch (err) {
        console.error("Error fetching bookings:", err);
        setError("Failed to load bookings. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [customerId]);

  const handleCancelBooking = async (id) => {
    try {
      const bookingToCancel = bookings.find((b) => b.id === id);

      if (!bookingToCancel) {
        alert("Booking not found");
        return;
      }

      if (bookingToCancel.status !== "PENDING") {
        alert("Only pending bookings can be cancelled");
        return;
      }

      await axios.post(`${API_BASE_URL}/bookings/${id}/cancel`);

      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "CANCELLED" } : b))
      );
      alert("Booking cancelled successfully");
    } catch (error) {
      console.error("Failed to cancel booking:", error);
      alert(error.response?.data?.message || "Failed to cancel booking");
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case "PENDING":
        return "bg-warning text-dark";
      case "APPROVED":
        return "bg-success";
      case "REJECTED":
        return "bg-danger";
      case "CANCELLED":
        return "bg-danger";
      case "COMPLETED":
        return "bg-info text-dark";
      case "CONFIRMED":
        return "bg-primary text-white";
      default:
        return "bg-light text-dark";
    }
  };

  // Modal popup for detailed booking info
  const BookingDetailsModal = ({ booking, onClose }) => {
    if (!booking) return null;

    const space = booking.marketSpace;
    const market = booking.marketSpace?.floor?.market;

    const imageSrc = space?.image
      ? `data:image/jpeg;base64,${space.image}`
      : null;

    return (
      <div
        className="modal d-block"
        tabIndex={-1}
        role="dialog"
        style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
        onClick={onClose}
      >
        <div
          className="modal-dialog"
          role="document"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Booking [ id {booking.id} ] Number</h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={onClose}
              ></button>
            </div>
            <div className="modal-body">
              {imageSrc && (
                <div className="text-center mb-3">
                  <img
                    src={imageSrc}
                    alt={space?.title || "Market Space Image"}
                    style={{
                      maxWidth: "100%",
                      maxHeight: "150px",
                      objectFit: "contain",
                    }}
                  />
                </div>
              )}

              <p>
                <strong>Market:</strong> {market?.name || "Unknown"}
              </p>
              <p>
                <strong>Location:</strong> {market?.location || "Unknown"}
              </p>
              <p>
                <strong>Space Title:</strong> {space?.title || "N/A"}
              </p>
              <p>
                <strong>Space Type:</strong> {space?.type || "N/A"}
              </p>
              <p>
                <strong>Floor:</strong> {space?.floor?.name || "N/A"}
              </p>
              <p>
                <strong>Booking Dates:</strong>{" "}
                {new Date(booking.startDate).toLocaleDateString()} to{" "}
                {new Date(booking.endDate).toLocaleDateString()}
              </p>
              <p>
                <strong>Quantity:</strong> {booking.quantity}
              </p>
              <p>
                <strong>Total Price:</strong> TZS{" "}
                {booking.totalPrice.toLocaleString()}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                <span className={`badge ${getStatusBadgeClass(booking.status)}`}>
                  {booking.status}
                </span>
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <h2 className="text-center mb-4">Your Bookings</h2>
          {loading ? (
            <div className="text-center">
              <div className="spinner-border text-primary" role="status" />
              <p>Loading bookings...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="alert alert-info text-center">
              No bookings found for your account.
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {bookings.map((booking) => {
                const space = booking.marketSpace;
                const market = booking.marketSpace?.floor?.market;

                return (
                  <div className="col" key={booking.id}>
                    <div className="card h-100">
                      <div className="card-body d-flex flex-column">
                        <h5 className="card-title">
                          [ Booking Id {booking.id} ] status
                          <span
                            className={`badge ${getStatusBadgeClass(
                              booking.status
                            )} ms-2`}
                          >
                            {booking.status}
                          </span>
                        </h5>
                        <div className="mb-3">
                          <h6>
                            <strong>Market Name : </strong>
                            {market?.name || "Unknown Market"}
                          </h6>
                          <p className="text-muted mb-1">
                            <strong>Location : </strong>
                            {market?.location || "Unknown Location"}
                          </p>
                          <p className="mb-1">
                            <strong>Space:</strong> {space?.title || "N/A"}
                          </p>
                          <p className="mb-1">
                            <strong>Product Type:</strong> {space?.type || "N/A"}
                          </p>
                          <p className="mb-1">
                            <strong>Floor:</strong> {space?.floor?.name || "N/A"}
                          </p>
                          <p className="mb-1">
                            <strong>Dates:</strong>{" "}
                            {new Date(booking.startDate).toLocaleDateString()} to{" "}
                            {new Date(booking.endDate).toLocaleDateString()}
                          </p>
                          <p className="mb-1">
                            <strong>Quantity:</strong> {booking.quantity}
                          </p>
                          <p className="mb-1">
                            <strong>Total Price:</strong> TZS{" "}
                            {booking.totalPrice.toLocaleString()}
                          </p>
                        </div>
                        <div className="mt-auto d-flex gap-2">
                          <button
                            className={`btn btn-sm flex-grow-1 ${
                              booking.status === "PENDING"
                                ? "btn-danger"
                                : "btn-outline-secondary"
                            }`}
                            onClick={() => handleCancelBooking(booking.id)}
                            disabled={booking.status !== "PENDING"}
                            title={
                              booking.status !== "PENDING"
                                ? "Only pending bookings can be cancelled"
                                : "Cancel this booking"
                            }
                          >
                            {booking.status === "CANCELLED"
                              ? "Cancelled"
                              : "Cancel Booking"}
                          </button>
                          <button
                            className="btn btn-sm btn-info flex-grow-1"
                            onClick={() => setSelectedBookingId(booking.id)}
                          >
                            More Info
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {selectedBookingId && (
            <BookingDetailsModal
              booking={bookings.find((b) => b.id === selectedBookingId)}
              onClose={() => setSelectedBookingId(null)}
            />
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default BookingInfo;
