import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { NavLink } from "react-router-dom";
import JUMBIKWERE from "../images"

const OwnerDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get marketId from localStorage (make sure to store as number)
  const marketId = Number(localStorage.getItem("marketId"));

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [bookingsRes, paymentsRes] = await Promise.all([
          axios.get("http://localhost:8080/api/bookings"),
          axios.get("http://localhost:8080/api/payments"),
        ]);

        // Filter bookings where booking.marketSpace.floor.market.id matches marketId
        const filteredBookings = bookingsRes.data.filter(
          (b) =>
            b.marketSpace &&
            b.marketSpace.floor &&
            b.marketSpace.floor.market &&
            b.marketSpace.floor.market.id === marketId
        );

        // Filter payments linked to filtered bookings by booking.id
        const filteredBookingIds = filteredBookings.map((b) => b.id);
        const filteredPayments = paymentsRes.data.filter(
          (p) => p.booking && filteredBookingIds.includes(p.booking.id)
        );

        setBookings(filteredBookings);
        setPayments(filteredPayments);
        setError(null);
      } catch (err) {
        console.error(err);
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [marketId]);

  // Stats calculations on filtered data
  const activeBookings = bookings.filter((b) => b.status === "APPROVED").length;
  const pendingActions = bookings.filter((b) => b.status === "PENDING").length;
  const totalRevenue = payments.reduce((sum, p) => sum + (p.payedAmount || 0), 0);

  // Format currency helper
  const formatCurrency = (amount) =>
    amount.toLocaleString("en-US", {
      style: "currency",
      currency: "TZS",
      minimumFractionDigits: 0,
    });

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString();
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
          className="flex-grow-1 overflow-auto"
          style={{ backgroundColor: "#f8f9fa" }}
        >
          <section className="market-hero">
            <div className="container px-4 py-5 text-center">
              <h1 className="display-5 fw-bold mb-3 text-white">
                <i className="bi bi-shop-window me-2"></i> Market Owner Dashboard
              </h1>
              <p className="lead mb-4 text-white-50">
                Manage your markets efficiently with real-time data and analytics
              </p>
              <div className="d-grid gap-2 d-sm-flex justify-content-sm-center">
                <NavLink
                  to="/owner-dash/manage-market-info"
                  className="btn btn-light btn-lg px-4 gap-3"
                >
                  <i className="bi bi-gear-fill me-2"></i> Manage Market
                </NavLink>
                <NavLink
                  to="/owner-dash/manage-bookings"
                  className="btn btn-outline-light btn-lg px-4"
                >
                  <i className="bi bi-calendar-check me-2"></i> View Bookings
                </NavLink>
              </div>
            </div>
          </section>

          <div className="container mt-n4 mb-4">
            <div className="row g-4">
              <div className="col-md-4">
                <div className="card stat-card bg-primary bg-gradient text-white">
                  <div className="card-body d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="text-uppercase mb-0">Active Bookings</h6>
                      <h2 className="mb-0">{loading ? "..." : activeBookings}</h2>
                    </div>
                    <div className="icon-shape">
                      <i className="bi bi-calendar-check fs-1"></i>
                    </div>
                  </div>
                  <p className="mt-2 mb-0 small">
                    <span className="text-white-50">Current approved bookings</span>
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card stat-card bg-success bg-gradient text-white">
                  <div className="card-body d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="text-uppercase mb-0">Total Revenue</h6>
                      <h2 className="mb-0">
                        {loading ? "..." : formatCurrency(totalRevenue)}
                      </h2>
                    </div>
                    <div className="icon-shape">
                      <i className="bi bi-currency-dollar fs-1"></i>
                    </div>
                  </div>
                  <p className="mt-2 mb-0 small">
                    <span className="text-white-50">Collected from bookings</span>
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card stat-card bg-warning bg-gradient text-dark">
                  <div className="card-body d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="text-uppercase mb-0">Pending Actions</h6>
                      <h2 className="mb-0">{loading ? "..." : pendingActions}</h2>
                    </div>
                    <div className="icon-shape">
                      <i className="bi bi-exclamation-triangle fs-1"></i>
                    </div>
                  </div>
                  <p className="mt-2 mb-0 small">
                    <span className="text-dark-50">Bookings awaiting approval</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Bookings */}
          <section className="container mb-5">
            <h3 className="mb-4">Recent Bookings</h3>
            {loading ? (
              <p>Loading bookings...</p>
            ) : error ? (
              <p className="text-danger">{error}</p>
            ) : bookings.length === 0 ? (
              <p>No bookings available.</p>
            ) : (
              <div className="table-responsive shadow-sm bg-white rounded">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Customer</th>
                      <th>Market Space</th>
                      <th>Dates</th>
                      <th>Quantity</th>
                      <th>Total Price</th>
                      <th>Status</th>
                      <th>Image</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.slice(0, 5).map((b) => (
                      <tr key={b.id}>
                        <td>#{b.id}</td>
                        <td>{b.customer?.fullName}</td>
                        <td>{b.marketSpace?.title}</td>
                        <td>
                          {formatDate(b.startDate)} - {formatDate(b.endDate)}
                        </td>
                        <td>{b.quantity}</td>
                        <td>{formatCurrency(b.totalPrice)}</td>
                        <td>
                          <span
                            className={`badge ${
                              b.status === "APPROVED"
                                ? "bg-success"
                                : b.status === "PENDING"
                                ? "bg-warning text-dark"
                                : b.status === "CANCELLED"
                                ? "bg-secondary"
                                : "bg-danger"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td style={{ maxWidth: 100 }}>
                          {b.marketSpace?.image ? (
                            <img
                              alt="market space"
                              src={`data:image/jpeg;base64,${b.marketSpace.image}`}
                              style={{ maxWidth: "100%", borderRadius: 5 }}
                            />
                          ) : (
                            <span>No Image</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Recent Payments */}
          <section className="container mb-5">
            <h3 className="mb-4">Recent Payments</h3>
            {loading ? (
              <p>Loading payments...</p>
            ) : error ? (
              <p className="text-danger">{error}</p>
            ) : payments.length === 0 ? (
              <p>No payments available.</p>
            ) : (
              <div className="table-responsive shadow-sm bg-white rounded">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Amount</th>
                      <th>Paid Amount</th>
                      <th>Control Number</th>
                      <th>Status</th>
                      <th>Payment Date</th>
                      <th>Booking ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.slice(0, 5).map((p) => (
                      <tr key={p.id}>
                        <td>#{p.id}</td>
                        <td>{formatCurrency(p.amount)}</td>
                        <td>{formatCurrency(p.payedAmount)}</td>
                        <td>{p.controlNumber}</td>
                        <td>
                          <span
                            className={`badge ${
                              p.status === "COMPLETE"
                                ? "bg-success"
                                : p.status === "PENDING"
                                ? "bg-warning text-dark"
                                : "bg-secondary"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td>{formatDate(p.paymentDate)}</td>
                        <td>#{p.booking?.id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
      <Footer />

      {/* Styles */}
      <style jsx>{`
        .market-hero {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 3rem 0;
          position: relative;
          overflow: hidden;
          margin-bottom: 2rem;
        }
        .market-hero:before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;`url(${KwereImage})`,
          height: 100%;
          background: url("https://images.unsplash.com/photo-1556740738-b6a63e27c4df?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80")
            no-repeat center center;
          background-size: cover;
          opacity: 0.15;
          z-index: 0;
        }
        .stat-card {
          border-radius: 12px;
          border: none;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease;
        }
        .stat-card:hover {
          transform: translateY(-5px);
        }
        .icon-shape {
          width: 50px;
          height: 50px;
          background-color: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
    </div>
  );
};

export default OwnerDashboard;
