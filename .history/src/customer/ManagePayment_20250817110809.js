import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:8080/api";

const ManagePayment = () => {
  // Get customer ID dynamically from localStorage
  const storedUser = localStorage.getItem("user");
  const customerId = storedUser ? JSON.parse(storedUser).id : null;

  const [bookings, setBookings] = useState([]);
  const [bookingId, setBookingId] = useState("");
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Fetch bookings for this customer where no control number generated yet
  const fetchBookings = async () => {
    if (!customerId) {
      alert("User not logged in.");
      return;
    }
    try {
      const res = await axios.get(`${API_URL}/bookings`);
      const paymentsRes = await axios.get(`${API_URL}/payments`);
      const generatedBookingIds = paymentsRes.data
        .filter((p) => p.controlNumber)
        .map((p) => p.booking?.id);

      const filtered = res.data.filter(
        (b) =>
          b.customer?.id === customerId &&
          !generatedBookingIds.includes(b.id)
      );

      setBookings(filtered);
    } catch (err) {
      alert("Failed to load bookings.");
    }
  };

  // Fetch payments for this customer only
  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/payments`);
      const filteredPayments = res.data.filter(
        (payment) => payment.booking?.customer?.id === customerId
      );
      setPayments(filteredPayments);
    } catch (err) {
      alert("Failed to load payments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchPayments();
  }, [customerId]);

  const handleGenerateControlNumber = async (e) => {
    e.preventDefault();
    if (!bookingId) return alert("Please select a booking");

    try {
      await axios.post(
        `${API_URL}/payments/generate-control-number/${bookingId}`
      );
      alert("Control number generated successfully");
      setBookingId("");
      fetchBookings(); // refresh bookings to remove generated ones
      fetchPayments(); // refresh payments
    } catch (err) {
      alert("Failed to generate control number");
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "COMPLETE":
        return "bg-success text-white";
      case "INCOMPLETE":
        return "bg-warning text-dark";
      default:
        return "bg-secondary text-white";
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
          <h2>Manage Payments</h2>

          {/* Generate Control Number Form */}
          <form
            onSubmit={handleGenerateControlNumber}
            className="mb-4 p-3 border rounded bg-white"
          >
            <h4>Generate Control Number</h4>
            <div className="row g-3 align-items-end">
              <div className="col-md-8">
                <label className="form-label">Select Booking</label>
                <select
                  className="form-select"
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  required
                >
                  <option value="">-- Select Booking --</option>
                  {bookings.map((booking) => (
                    <option key={booking.id} value={booking.id}>
                      #{booking.id} | {booking.marketSpace?.title} |{" "}
                      {booking.bookingDate} | {booking.totalPrice} TZS
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <button type="submit" className="btn btn-primary w-100">
                  Generate
                </button>
              </div>
            </div>
          </form>

          {/* Payments Table */}
          <h4 className="mt-4 mb-3">Your Payments</h4>
          {loading ? (
            <p>Loading payments...</p>
          ) : payments.length === 0 ? (
            <div className="text-center p-3">
              <p>No payments available.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Control Number</th>
                    <th>Total Amount</th>
                    <th>Paid</th>
                    <th>Remaining Balance</th>
                    <th>Status</th>
                    <th>Payment Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>{payment.booking?.id}</td>
                      <td>{payment.controlNumber}</td>
                      <td>{payment.amount} TZS</td>
                      <td>{payment.payedAmount} TZS</td>
                      <td className="text-center text-danger fw-bold">
                        {payment.amount - payment.payedAmount}
                      </td>
                      <td className="text-center">
                        <span
                          className={`badge ${getStatusClass(payment.status)}`}
                        >
                          {payment.status}
                        </span>
                      </td>
                      <td>{payment.paymentDate}</td>
                      <td>
                        {payment.status !== "COMPLETE" && (
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() =>
                              navigate("/pay", {
                                state: {
                                  controlNumber: payment.controlNumber,
                                  remaining:
                                    payment.amount - payment.payedAmount,
                                },
                              })
                            }
                          >
                            Pay
                          </button>
                        )}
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

export default ManagePayment;
