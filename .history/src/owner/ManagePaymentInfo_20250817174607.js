// src/owner/ManagePaymentInfo.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = "http://localhost:8080/api/payments";

const ManagePaymentInfo = () => {
  const [revenueSummary, setRevenueSummary] = useState({
    totalRevenue: 0,
    totalPayouts: 0,
    balance: 0,
    pendingPayouts: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      // Correct: await used inside async function
      const res = await axios.get(API_URL);
      const payments = res.data;

      let totalIncome = 0;
      // let totalPayouts = 0;
      let pendingPayouts = 0;

      const transactionList = payments.map((payment) => {
        const type = "Income"; // Since it's from customer to market
        const status = payment.status === "COMPLETE" ? "Completed" : "Pending";
        const amount = payment.payedAmount || 0;

        if (status === "Completed") {
          totalIncome += amount;
        } else {
          pendingPayouts += (payment.amount || 0) - amount;
        }

        return {
          id: payment.id,
          date: payment.paymentDate,
          description: `Booking #${payment.booking?.id || "N/A"}`,
          amount,
          type,
          status,
        };
      });

      const balance = totalIncome - totalPayouts;

      setTransactions(transactionList);
      setRevenueSummary({
        totalRevenue: totalIncome,
        // totalPayouts: totalPayouts,
        balance,
        pendingPayouts,
      });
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

  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: "#f5f7fa" }}>
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 overflow-auto p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <div className="container-fluid mt-4">
            <div className="card shadow-lg p-4 bg-white border-0 rounded-4">
              <h3 className="mb-3 text-primary fw-bold display-6">
                <i className="bi bi-currency-dollar me-3"></i>Market Finances Overview
              </h3>

              {loading ? (
                <div className="text-center my-5">
                  <div
                    className="spinner-border text-primary"
                    role="status"
                    style={{ width: "3rem", height: "3rem" }}
                  />
                  <p className="mt-3">Fetching payment info...</p>
                </div>
              ) : error ? (
                <div className="alert alert-danger">{error}</div>
              ) : (
                <>
                  <div className="row g-3 mb-4">
                    {[
                      { label: "Total Revenue", value: revenueSummary.totalRevenue, icon: "graph-up-arrow" },
                      { label: "Total Payouts", value: revenueSummary.totalPayouts, icon: "cash-stack" },
                      { label: "Current Balance", value: revenueSummary.balance, icon: "wallet2" },
                      { label: "Pending Payouts", value: revenueSummary.pendingPayouts, icon: "hourglass" },
                    ].map(({ label, value, icon }) => (
                      <div className="col-md-6 col-lg-3 d-flex" key={label}>
                        <div className="card text-center bg-warning-subtle flex-fill shadow-sm border-0 rounded-3 animate__animated animate__fadeInUp">
                          <div className="card-body p-3">
                            <i className={`bi bi-${icon} fs-4 mb-1`} />
                            <h6 className="card-title text-dark">{label}</h6>
                            <p className="card-text fs-5 fw-bold text-dark">{formatTsh(value)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <h4 className="mb-3 text-secondary fw-bold text-center">
                    <i className="bi bi-receipt-cutoff me-2"></i>Recent Transactions
                  </h4>

                  <div className="table-responsive bg-white rounded-3 shadow-sm p-3">
                    <table className="table table-hover table-borderless table-striped align-middle">
                      <thead className="bg-primary text-white">
                        <tr>
                          <th>Transaction ID</th>
                          <th>Date</th>
                          <th>Description</th>
                          <th>Amount</th>
                          <th>Type</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.length > 0 ? (
                          transactions.map((txn) => (
                            <tr key={txn.id}>
                              <td>#{txn.id}</td>
                              <td>{txn.date}</td>
                              <td>{txn.description}</td>
                              <td className={txn.type === "Income" ? "text-success fw-bold" : "text-danger fw-bold"}>
                                {txn.type === "Income" ? "+" : "-"} {formatTsh(txn.amount)}
                              </td>
                              <td>
                                <span
                                  className={`badge ${
                                    txn.type === "Income"
                                      ? "bg-success-subtle text-success"
                                      : "bg-primary-subtle text-primary"
                                  } p-1 rounded-pill`}
                                >
                                  {txn.type}
                                </span>
                              </td>
                              <td>
                                <span
                                  className={`badge ${
                                    txn.status === "Completed"
                                      ? "bg-success-subtle text-success"
                                      : "bg-warning-subtle text-warning"
                                  } p-1 rounded-pill`}
                                >
                                  {txn.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="6" className="text-center">
                              No transactions found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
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
