import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = "http://localhost:8080/api";

const ManagePayment = () => {
  const [bookingId, setBookingId] = useState("");
  const [payments, setPayments] = useState([]);
  const [amountToPay, setAmountToPay] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchPayments = async () => {
    try {
      const res = await axios.get(`${API_URL}/payments`);
      setPayments(res.data);
    } catch (err) {
      alert("Failed to load payments.");
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleGenerateControlNumber = async (e) => {
    e.preventDefault();
    if (!bookingId.trim()) return alert("Please enter a booking ID");

    try {
      await axios.post(
        `${API_URL}/payments/generate-control-number/${bookingId}`
      );
      alert("Control number generated");
      setBookingId("");
      fetchPayments();
    } catch (err) {
      alert("Failed to generate control number");
    }
  };

  const handlePayNow = async (controlNumber) => {
    if (!amountToPay || isNaN(amountToPay))
      return alert("Enter a valid amount");

    try {
      const res = await axios.post(`${API_URL}/payments/pay`, null, {
        params: {
          controlNumber,
          amountPaidNow: parseFloat(amountToPay),
        },
      });
      alert(res.data);
      setAmountToPay("");
      fetchPayments();
    } catch (err) {
      alert(err.response?.data || "Payment failed");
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

          {/* Generate Control Number */}
          <form
            onSubmit={handleGenerateControlNumber}
            className="mb-4 p-3 border rounded bg-white"
          >
            <h4>Generate Control Number</h4>
            <div className="row g-3 align-items-end">
              <div className="col-md-8">
                <label className="form-label">Booking ID</label>
                <input
                  type="text"
                  className="form-control"
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <button type="submit" className="btn btn-primary w-100">
                  Generate
                </button>
              </div>
            </div>
          </form>

          {/* Payment Table */}
          <h4 className="mt-4 mb-3">All Payments</h4>
          {loading ? (
            <p>Loading payments...</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Control Number</th>
                    <th>Total Amount</th>
                    <th>Paid</th>
                    <th>Status</th>
                    <th>Payment Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center">
                        No payments available.
                      </td>
                    </tr>
                  ) : (
                    payments.map((payment) => (
                      <tr key={payment.id}>
                        <td>{payment.booking?.id}</td>
                        <td>{payment.controlNumber}</td>
                        <td>{payment.amount} TZS</td>
                        <td>{payment.payedAmount} TZS</td>
                        <td>
                          <span
                            className={`badge ${getStatusClass(
                              payment.status
                            )}`}
                          >
                            {payment.status}
                          </span>
                        </td>
                        <td>{payment.paymentDate}</td>
                        <td>
                          <div className="input-group">
                            <input
                              type="number"
                              placeholder="Amount"
                              className="form-control form-control-sm"
                              value={amountToPay}
                              onChange={(e) => setAmountToPay(e.target.value)}
                            />
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() =>
                                handlePayNow(payment.controlNumber)
                              }
                            >
                              Pay Now
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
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
