import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { NavLink } from "react-router-dom";

import KwereImage from '../images/Kwere_Image.jpg';

const API_BASE_URL = "http://localhost:8080/api";

// Simple count-up animation hook for numbers
const useCountUp = (target, duration = 1000) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    if (target === 0) {
      setCount(0);
      return;
    }
    const increment = target / (duration / 30);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 30);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
};

const CustomerDashboard = () => {
  // Get logged-in user from localStorage
  const storedUser = localStorage.getItem('user');
  const customerId = storedUser ? JSON.parse(storedUser).id : null;

  const [, setMarkets] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loadingMarkets, setLoadingMarkets] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [errorMarkets, setErrorMarkets] = useState(null);
  const [errorBookings, setErrorBookings] = useState(null);

  useEffect(() => {
    const fetchMarkets = async () => {
      try {
        setLoadingMarkets(true);
        const response = await axios.get(`${API_BASE_URL}/markets`);
        setMarkets(response.data);
      } catch (error) {
        setErrorMarkets("Failed to load markets.");
      } finally {
        setLoadingMarkets(false);
      }
    };
    fetchMarkets();
  }, []);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!customerId) {
        setErrorBookings("User not logged in.");
        setLoadingBookings(false);
        return;
      }
      try {
        setLoadingBookings(true);
        const response = await axios.get(`${API_BASE_URL}/bookings`);
        const filtered = response.data.filter(
          (booking) => booking.customer?.id === customerId
        );
        setBookings(filtered);
      } catch (error) {
        setErrorBookings("Failed to load bookings.");
      } finally {
        setLoadingBookings(false);
      }
    };
    fetchBookings();
  }, [customerId]);

  // Summary counts
  const totalBookings = bookings.length;
  const pendingCount = bookings.filter((b) => b.status === "PENDING").length;
  const approvedCount = bookings.filter((b) => b.status === "APPROVED").length;
  const cancelledCount = bookings.filter((b) => b.status === "CANCELLED").length;

  // Animate counts
  const animatedTotal = useCountUp(totalBookings);
  const animatedPending = useCountUp(pendingCount);
  const animatedApproved = useCountUp(approvedCount);
  const animatedCancelled = useCountUp(cancelledCount);

  return (
    <div className="d-flex flex-column min-vh-100 bg-gradient" style={{background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"}}>
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main
          className="flex-grow-1 p-4"
          style={{ backgroundColor: "#fefefe", borderRadius: "0 20px 20px 0", boxShadow: "rgba(100, 100, 111, 0.2) 0px 7px 29px 0px" }}
        >
          {/* Hero Section */}
          <section
            className="py-5 text-center text-white position-relative overflow-hidden rounded-4 mb-5"
            style={{
              backgroundImage: `url(${KwereImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              minHeight: "350px",
              boxShadow: "inset 0 0 0 2000px rgba(0, 0, 0, 0.45)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: "20px",
            }}
          >
            <h1
              className="display-4 fw-bold mb-3"
              style={{
                textShadow: "3px 3px 10px rgba(0,0,0,0.8)",
                letterSpacing: "2px",
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Welcome to the Heart of Zanzibar Markets!
            </h1>
            <p
              className="lead fs-5 mb-4 px-4"
              style={{
                maxWidth: "720px",
                textShadow: "2px 2px 8px rgba(0,0,0,0.7)",
                fontFamily: "'Open Sans', sans-serif",
              }}
            >
              Dive into the vibrant tapestry of Jumbi and Mwanakwerekwe. Discover
              unparalleled freshness, rich culture, and endless opportunities.
            </p>
            <NavLink
              to="/browse-market"
              className="btn btn-warning btn-lg rounded-pill fw-bold shadow-lg"
              style={{ fontSize: "1.15rem", letterSpacing: "1.2px" }}
            >
              Start Your Market Journey{" "}
              <i className="bi bi-arrow-right-circle-fill ms-2"></i>
            </NavLink>
          </section>

          {/* Booking Summary Cards */}
          <section className="container mb-5">
            <h3 className="mb-4 text-center fw-bold text-primary" style={{fontFamily: "'Poppins', sans-serif"}}>
              Your Booking Summary
            </h3>
            <div className="row g-4">
              {[
                {
                  label: "Total Bookings",
                  icon: "bi-journal-check",
                  value: animatedTotal,
                  gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                },
                {
                  label: "Pending Bookings",
                  icon: "bi-hourglass-split",
                  value: animatedPending,
                  gradient: "linear-gradient(135deg, #f6d365 0%, #fda085 100%)",
                },
                {
                  label: "Approved Bookings",
                  icon: "bi-check-circle",
                  value: animatedApproved,
                  gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
                },
                {
                  label: "Cancelled Bookings",
                  icon: "bi-x-circle",
                  value: animatedCancelled,
                  gradient: "linear-gradient(135deg, #f85032 0%, #e73827 100%)",
                },
              ].map(({ label, icon, value, gradient }, idx) => (
                <div className="col-6 col-md-3" key={idx}>
                  <div
                    className="card shadow-lg rounded-4 h-100 text-center p-4"
                    style={{
                      background: gradient,
                      color: "#fff",
                      cursor: "default",
                      transition: "transform 0.3s ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                  >
                    <i className={`bi ${icon} display-4 mb-3`} />
                    <h2
                      className="fw-bold"
                      style={{ fontFamily: "'Poppins', sans-serif", fontWeight: "900" }}
                    >
                      {value}
                    </h2>
                    <p className="fs-5">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default CustomerDashboard;
