// src/owner/ManagePaymentInfo.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import jsPDF from "jspdf";
import "jspdf-autotable";

const API_URL = "http://localhost:8080/api/payments";

const ManagePaymentInfo = () => {
  const [totalPayouts, setTotalPayouts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(API_URL);
      const payments = res.data;

      let payouts = 0;
      payments.forEach((payment) => {
        if (payment.status === "COMPLETE") {
          payouts += payment.payedAmount || 0;
        }
      });

      setTotalPayouts(payouts);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch payment data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const formatTsh = (amount) => {
    return `Tsh ${amount.toLocaleString("en-TZ")}`;
  };

  // 👉 Function ya download PDF na logo
  const handleDownloadPDF = () => {
    const doc = new jsPDF();

    // Add logo (weka logo.png ndani ya public/ folder ya React project)
    const logo = new Image();
    logo.src = "/logo.png"; // path ya public/logo.png

    logo.onload = () => {
      doc.addImage(logo, "PNG", 15, 10, 30, 30); // (image, type, x, y, width, height)

      doc.setFontSize(18);
      doc.text("Market Owner Payout Report", 60, 25);
      doc.setFontSize(12);
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 60, 35);

      doc.autoTable({
        startY: 50,
        head: [["Report Item", "Amount"]],
        body: [["Total Payouts", formatTsh(totalPayouts)]],
      });

      doc.save("payout-report.pdf");
    };
  };

  return (
    <div
      className="d-flex flex-column min-vh-100"
      style={{ backgroundColor: "#f5f7fa" }}
    >
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main
          className="flex-grow-1 overflow-auto p-4"
          style={{ backgroundColor: "#f8f9fa" }}
        >
          <div className="container-fluid mt-4">
            <div className="card shadow-lg p-4 bg-white border-0 rounded-4 text-center">
              <h3 className="mb-3 text-primary fw-bold display-6">
                <i className="bi bi-cash-stack me-3"></i>Total Payouts
              </h3>

              {loading ? (
                <div className="text-center my-5">
                  <div
                    className="spinner-border text-primary"
                    role="status"
                    style={{ width: "3rem", height: "3rem" }}
                  />
                  <p className="mt-3">Fetching payouts...</p>
                </div>
              ) : error ? (
                <div className="alert alert-danger">{error}</div>
              ) : (
                <>
                  <p className="fs-3 fw-bold text-dark mt-3">
                    {formatTsh(totalPayouts)}
                  </p>
                  <button
                    className="btn btn-success mt-3"
                    onClick={handleDownloadPDF}
                  >
                    <i className="bi bi-download me-2"></i> Download as PDF
                  </button>
                </>
              )}
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManagePaymentInfo;
