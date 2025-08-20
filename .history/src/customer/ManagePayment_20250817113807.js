import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = "http://localhost:8080/api";

const ManagePayment = () => {
  const storedUser = localStorage.getItem("user");
  const customerId = storedUser ? JSON.parse(storedUser).id : null;

  const [payments, setPayments] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [payAmount, setPayAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchPayments = async () => {
    if (!customerId) return;
    try {
      const res = await axios.get(`${API_URL}/payments`);
      const filtered = res.data.filter(
        (p) => p.booking?.customer?.id === customerId
      );
      setPayments(filtered);
    } catch (err) {
      alert("Failed to fetch payments");
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handlePayClick = (payment) => {
    setSelectedPayment(payment);
    setPayAmount(payment.amount - payment.payedAmount);
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    if (!selectedPayment || !payAmount) return;
    try {
      setLoading(true);
      await axios.post(
        `${API_URL}/pay?controlNumber=${selectedPayment.controlNumber}&amountPaidNow=${payAmount}`
      );
      alert("Payment successful!");
      setSelectedPayment(null);
      setPayAmount("");
      fetchPayments();
    } catch (err) {
      alert(err.response?.data || "Payment failed");
    } finally {
      setLoading(false);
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
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <h2>Manage Payments</h2>

          <div className="table-responsive">
            <table className="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Control Number</th>
                  <th>Total Amount</th>
                  <th>Paid</th>
                  <th>Remaining</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.length > 0 ? (
                  payments.map((p) => (
                    <tr key={p.id}>
                      <td>{p.booking?.id}</td>
                      <td>{p.controlNumber}</td>
                      <td>{p.amount} TZS</td>
                      <td>{p.payedAmount} TZS</td>
                      <td>{p.amount - p.payedAmount} TZS</td>
                      <td>
                        <span className={`badge ${getStatusClass(p.status)}`}>
                          {p.status}
                        </span>
                      </td>
                      <td>
                        {p.status !== "COMPLETE" && (
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => handlePayClick(p)}
                          >
                            Pay
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center">
                      No payments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {selectedPayment && (
            <div className="p-4 mt-4 border rounded bg-white shadow-sm">
              <h4>Pay for Booking #{selectedPayment.booking?.id}</h4>
              <form onSubmit={handleSubmitPayment} className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Control Number</label>
                  <input
                    type="text"
                    className="form-control"
                    value={selectedPayment.controlNumber}
                    readOnly
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Amount to Pay (TZS)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    max={selectedPayment.amount - selectedPayment.payedAmount}
                    required
                  />
                </div>
                <div className="col-12 text-end">
                  <button type="submit" className="btn btn-success" disabled={loading}>
                    {loading ? "Processing..." : "Submit Payment"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary ms-2"
                    onClick={() => setSelectedPayment(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManagePayment;
