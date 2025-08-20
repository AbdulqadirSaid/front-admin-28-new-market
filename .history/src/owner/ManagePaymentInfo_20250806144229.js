// src/owner/PaymentInfo.js
import React, { useState, useEffect } from 'react';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const ManagePaymentInfo = () => {
  const [revenueSummary, setRevenueSummary] = useState({
    totalRevenue: 0,
    totalPayouts: 0,
    balance: 0,
    pendingPayouts: 0
  });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPaymentData();
  }, []);

  const fetchPaymentData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:8080/api/payments");
      if (!response.ok) throw new Error("Failed to fetch payments");

      const payments = await response.json();

      let totalIncome = 0;
      let totalPayouts = 0;
      let pendingPayouts = 0;

      const transformed = payments.map((p) => {
        const isIncome = p.booking && p.status === "COMPLETE";
        const amount = p.payedAmount;

        if (isIncome) totalIncome += amount;
        if (!isIncome && p.status === "INCOMPLETE") pendingPayouts += amount;

        return {
          id: p.id,
          date: p.paymentDate,
          description: `Booking ID ${p.booking?.id || "N/A"}`,
          amount: amount,
          type: isIncome ? "Income" : "Payout",
          status: p.status === "COMPLETE" ? "Completed" : "Pending",
        };
      });

      const balance = totalIncome - totalPayouts;

      setTransactions(transformed);
      setRevenueSummary({
        totalRevenue: totalIncome,
        totalPayouts: totalPayouts,
        balance: balance,
        pendingPayouts: pendingPayouts,
      });
    } catch (err) {
      console.error("Fetch failed:", err);
      setError("Failed to load payment data.");
    } finally {
      setLoading(false);
    }
  };

  const formatTsh = (amount) => `Tsh ${amount?.toLocaleString('en-TZ')}`;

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
              <p className="mb-4 text-muted lead">
                Gain comprehensive insights into your market's financial performance and manage transactions effortlessly.
              </p>

              {loading && (
                <div className="d-flex flex-column align-items-center justify-content-center my-5 py-5">
                  <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                    <span className="visually-hidden">Loading Payment Info...</span>
                  </div>
                  <p className="mt-3 lead text-muted">Fetching your financial data...</p>
                </div>
              )}

              {error && (
                <div className="alert alert-danger my-4" role="alert">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>{error}
                </div>
              )}

              {!loading && !error && (
                <>
                  <div className="row g-3 mb-4">
                    <div className="col-md-6 col-lg-3 d-flex">
                      <div className="card text-center text-dark bg-warning-subtle flex-fill shadow-sm border-0 rounded-3">
                        <div className="card-body p-3">
                          <i className="bi bi-graph-up-arrow fs-4 mb-1"></i>
                          <h6 className="card-title text-dark">Total Revenue</h6>
                          <p className="card-text fs-5 fw-bold text-dark">{formatTsh(revenueSummary.totalRevenue)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3 d-flex">
                      <div className="card text-center text-dark bg-warning-subtle flex-fill shadow-sm border-0 rounded-3">
                        <div className="card-body p-3">
                          <i className="bi bi-cash-stack fs-4 mb-1"></i>
                          <h6 className="card-title text-dark">Total Payouts</h6>
                          <p className="card-text fs-5 fw-bold text-dark">{formatTsh(revenueSummary.totalPayouts)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3 d-flex">
                      <div className="card text-center text-dark bg-warning-subtle flex-fill shadow-sm border-0 rounded-3">
                        <div className="card-body p-3">
                          <i className="bi bi-wallet2 fs-4 mb-1"></i>
                          <h6 className="card-title text-dark">Current Balance</h6>
                          <p className="card-text fs-5 fw-bold text-dark">{formatTsh(revenueSummary.balance)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3 d-flex">
                      <div className="card text-center text-dark bg-warning-subtle flex-fill shadow-sm border-0 rounded-3">
                        <div className="card-body p-3">
                          <i className="bi bi-hourglass fs-4 mb-1"></i>
                          <h6 className="card-title text-dark">Pending Payouts</h6>
                          <p className="card-text fs-5 fw-bold text-dark">{formatTsh(revenueSummary.pendingPayouts)}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Transactions Table */}
                  <h4 className="mb-3 text-secondary fw-bold text-center">
                    <i className="bi bi-receipt-cutoff me-2"></i>Recent Transactions
                  </h4>
                  {transactions.length > 0 ? (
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
                          {transactions.map(transaction => (
                            <tr key={transaction.id}>
                              <td>#{transaction.id}</td>
                              <td>{transaction.date}</td>
                              <td>{transaction.description}</td>
                              <td className={transaction.type === 'Income' ? 'text-success fw-bold' : 'text-danger fw-bold'}>
                                {transaction.type === 'Income' ? '+' : '-'} {formatTsh(transaction.amount)}
                              </td>
                              <td>
                                <span className={`badge ${transaction.type === 'Income' ? 'bg-success-subtle text-success' : 'bg-primary-subtle text-primary'} p-1 rounded-pill`}>
                                  {transaction.type}
                                </span>
                              </td>
                              <td>
                                <span className={`badge ${transaction.status === 'Completed' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'} p-1 rounded-pill`}>
                                  {transaction.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="alert alert-info text-center my-4" role="alert">
                      <i className="bi bi-info-circle me-2"></i>No transactions found.
                    </div>
                  )}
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
