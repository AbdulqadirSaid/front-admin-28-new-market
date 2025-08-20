import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useLocation } from "react-router-dom";

const API_URL = "http://localhost:8080/api/payments";

const PayWithControlNumber = () => {
  const location = useLocation();

  // Data kutoka ManagePayment
  const prefilledControlNumber = location.state?.controlNumber || "";
  const remainingBalance = location.state?.remaining || 0;

  const [controlNumber, setControlNumber] = useState(prefilledControlNumber);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (prefilledControlNumber) {
      setControlNumber(prefilledControlNumber);
    }
  }, [prefilledControlNumber]);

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
      setAmount("");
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
        <main
          className="flex-grow-1 p-4"
          style={{ backgroundColor: "#f8f9fa" }}
        >
          <h2>Pay with Control Number</h2>
          <div className="p-4 border rounded bg-white shadow-sm">
            <form onSubmit={handleSubmit} className="row g-3">
              {/* Control Number */}
              <div className="col-md-6">
                <label className="form-label">Control Number</label>
                <input
                  type="text"
                  className="form-control"
                  value={controlNumber}
                  onChange={(e) => setControlNumber(e.target.value)}
                  readOnly={!!prefilledControlNumber} // control number ikiwa imetumwa haiwezi kubadilishwa
                  required
                />
              </div>

              {/* Amount */}
              <div className="col-md-6">
                <label className="form-label">
                  Amount to Pay (Remaining:{" "}
                  <span className="text-danger fw-bold">
                    {remainingBalance} TZS
                  </span>
                  )
                </label>
                <input
                  type="number"
                  className="form-control"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`Up to ${remainingBalance} TZS`}
                  max={remainingBalance}
                  required
                />
                {remainingBalance > 0 && (
                  <button
                    type="button"
                    className="btn btn-link p-0 mt-1"
                    onClick={() => setAmount(remainingBalance)}
                  >
                    Pay Full Balance
                  </button>
                )}
              </div>

              {/* Submit */}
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
