import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const BookingInfo = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null); // For disabling cancel button during request
  const [marketInfo, setMarketInfo] = useState({});
  const customerId = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user")).id
    : null;

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/bookings")
      .then((response) => {
        const filteredBookings = response.data.filter(
          (booking) => booking.customer.id === customerId
        );
        setBookings(filteredBookings);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching bookings:", error);
        setLoading(false);
      });
  }, [customerId]);

  useEffect(() => {
    if (bookings.length > 0) {
      bookings.forEach((booking) => {
        axios
          .get(
            `http://localhost:8080/api/market-spaces/${booking.marketSpace.id}`
          )
          .then((response) => {
            setMarketInfo((prev) => ({
              ...prev,
              [booking.marketSpace.id]: response.data.market,
            }));
          })
          .catch((error) => {
            console.error("Error fetching market info:", error);
          });
      });
    }
  }, [bookings]);

  const handleCancelBooking = async (id) => {
    const bookingToUpdate = bookings.find((b) => b.id === id);
    if (!bookingToUpdate) return;
    if (bookingToUpdate.status === "Cancelled") return; // Already cancelled

    const updatedBooking = { ...bookingToUpdate, status: "Cancelled" };

    try {
      setCancellingId(id);
      const response = await axios.put(
        `http://localhost:8080/api/bookings/${id}`,
        updatedBooking
      );
      setBookings((prev) => prev.map((b) => (b.id === id ? response.data : b)));
      alert("Booking cancelled successfully.");
    } catch (error) {
      console.error("Failed to cancel booking:", error);
      alert("Failed to cancel booking. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main
          className="flex-grow-1 p-4"
          style={{ backgroundColor: "#f8f9fa" }}
        >
          <h2 className="text-center mb-4">Booking Information</h2>
          <p className="text-center">
            Details of available markets and their current status.
          </p>

          {loading ? (
            <p>Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <div className="alert alert-warning text-center">
              No bookings found for customer ID {customerId}.
            </div>
          ) : (
            <div className="row">
              {bookings.map((booking) => (
                <div className="col-md-4 mb-4" key={booking.id}>
                  <div className="card booking-card">
                    <div className="card-body">
                      <h5 className="card-title">{`B-${String(
                        booking.id
                      ).padStart(3, "0")}`}</h5>
                      <p className="card-text">
                        <strong>Market Name:</strong>{" "}
                        {marketInfo[booking.marketSpace.id]?.name || "N/A"}
                        <br />
                        <strong>Market Location:</strong>{" "}
                        {marketInfo[booking.marketSpace.id]?.location || "N/A"}
                        <br />
                        <strong>Market Status:</strong>{" "}
                        {marketInfo[booking.marketSpace.id]?.status || "N/A"}
                        <br />
                        <strong>Market Type:</strong>{" "}
                        {booking.marketSpace?.type || "N/A"}
                        <br />
                        <strong>Start Date:</strong> {booking.startDate}
                        <br />
                        <strong>End Date:</strong> {booking.endDate}
                        <br />
                        <strong>Total Price:</strong>{" "}
                        {`TZS ${booking.totalPrice.toLocaleString()}`}
                        <br />
                        <span
                          className={`badge ${
                            booking.status === "Active"
                              ? "bg-success"
                              : booking.status === "Booked"
                              ? "bg-info"
                              : booking.status === "Cancelled"
                              ? "bg-danger"
                              : "bg-warning"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </p>
                      <div className="d-flex justify-content-start">
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleCancelBooking(booking.id)}
                          disabled={
                            booking.status === "Cancelled" ||
                            cancellingId === booking.id
                          }
                        >
                          {cancellingId === booking.id
                            ? "Cancelling..."
                            : "Cancel"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default BookingInfo;
