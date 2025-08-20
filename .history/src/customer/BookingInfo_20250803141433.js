import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import { toast } from "react-toastify";

const BookingInfo = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const customerId = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user")).id
    : null;

  useEffect(() => {
    if (!customerId) {
      navigate("/login");
      return;
    }

    const fetchBookings = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/api/bookings/customer/${customerId}`
        );
        setBookings(response.data);
      } catch (err) {
        setError("Failed to fetch bookings. Please try again later.");
        console.error("Error fetching bookings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [customerId, navigate]);

  const handleCancelBooking = async (id) => {
    try {
      const response = await axios.post(
        `http://localhost:8080/api/bookings/${id}/cancel`
      );
      setBookings(bookings.map(b => b.id === id ? response.data : b));
      toast.success("Booking cancelled successfully!");
    } catch (err) {
      console.error("Failed to cancel booking:", err);
      toast.error(
        err.response?.data?.message || "Failed to cancel booking. Please try again."
      );
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "PENDING":
        return "bg-warning text-dark";
      case "APPROVED":
        return "bg-success";
      case "REJECTED":
        return "bg-danger";
      case "CANCELLED":
        return "bg-secondary";
      case "COMPLETED":
        return "bg-info text-dark";
      default:
        return "bg-light text-dark";
    }
  };

  if (loading) {
    return (
      <div className="d-flex flex-column min-vh-100">
        <Header />
        <div className="d-flex flex-grow-1">
          <Sidebar />
          <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
            <div className="text-center">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p>Loading your bookings...</p>
            </div>
          </main>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>My Bookings</h2>
          </div>

          {error ? (
            <div className="alert alert-danger">{error}</div>
          ) : bookings.length === 0 ? (
            <div className="alert alert-info">
              You don't have any bookings yet. Start by booking a market space.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead className="table-dark">
                  <tr>
                    <th>Booking ID</th>
                    <th>Market Space</th>
                    <th>Dates</th>
                    <th>Duration</th>
                    <th>Total Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>B-{String(booking.id).padStart(4, "0")}</td>
                      <td>
                        {booking.marketSpace?.name || "N/A"}
                        <br />
                        <small className="text-muted">
                          {booking.marketSpace?.market?.name || "N/A"}
                        </small>
                      </td>
                      <td>
                        {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                      </td>
                      <td>
                        {Math.ceil(
                          (new Date(booking.endDate) - new Date(booking.startDate)) /
                            (1000 * 60 * 60 * 24)
                        ) + 1}{" "}
                        days
                      </td>
                      <td>TZS {booking.totalPrice?.toLocaleString() || "0"}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(booking.status)}`}>
                          {booking.status}
                        </span>
                        {booking.rejectionReason && (
                          <div className="text-danger small">
                            Reason: {booking.rejectionReason}
                          </div>
                        )}
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-danger me-2"
                          onClick={() => handleCancelBooking(booking.id)}
                          disabled={
                            !["PENDING", "APPROVED"].includes(booking.status) ||
                            new Date(booking.startDate) < new Date()
                          }
                          title={
                            new Date(booking.startDate) < new Date()
                              ? "Cannot cancel past bookings"
                              : ""
                          }
                        >
                          Cancel
                        </button>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() =>
                            navigate(`/booking-details/${booking.id}`)
                          }
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default BookingInfo;