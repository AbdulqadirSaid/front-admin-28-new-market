import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useNavigate, useLocation } from "react-router-dom";

const API_URL = "http://localhost:8080/api/payments";

const PayWithControlNumber = () => {
  const [controlNumber, setControlNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.controlNumber) {
      setControlNumber(location.state.controlNumber);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!controlNumber || !amount) {
      alert("Please fill all fields");
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post(
        `${API_URL}/pay?controlNumber=${controlNumber}&amountPaidNow=${amount}`
      );
      alert(res.data || "Payment successful!");
      navigate("/manage-payments", { replace: true });
    } catch (err) {
      alert(err.response?.data || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <h2>Pay with Control Number</h2>
          <div className="p-4 border rounded bg-white shadow-sm">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Control Number</label>
                <input
                  type="text"
                  className="form-control"
                  value={controlNumber}
                  onChange={(e) => setControlNumber(e.target.value)}
                  required
                  readOnly={!!location.state?.controlNumber}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Amount to Pay (TZS)</label>
                <input
                  type="number"
                  className="form-control"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="col-12 text-end">
                <button
                  type="submit"
                  className="btn btn-success px-4"
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Submit Payment"}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default PayWithControlNumber;
