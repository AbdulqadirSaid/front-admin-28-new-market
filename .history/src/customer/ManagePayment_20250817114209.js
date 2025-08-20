import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = "http://localhost:8080/api";

const ManagePayment = () => {
  const storedUser = localStorage.getItem("user");
  const customerId = storedUser ? JSON.parse(storedUser).id : null;

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchPayments = async () => {
    if (!customerId) return;
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/payments`);
      const filtered = res.data.filter(
        (p) => p.booking?.customer?.id === customerId
      );
      setPayments(filtered);
    } catch (err) {
      alert("Failed to fetch payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handlePayClick = (payment) => {
    navigate("/pay", { state: { controlNumber: payment.controlNumber } });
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
          {loading ? (
            <p>Loading payments...</p>
          ) : payments.length === 0 ? (
            <p>No payments found</p>
          ) : (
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
                  {payments.map((p) => (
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
                            className="btn btn-success btn-sm"
                            onClick={() => handlePayClick(p)}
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
