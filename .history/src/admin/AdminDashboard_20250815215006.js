import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { Bar, Pie } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from "chart.js";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const API_CUSTOMERS = "http://localhost:8080/api/customers";
const API_MARKET_OWNERS = "http://localhost:8080/api/market-owners";
const API_MARKETS = "http://localhost:8080/api/markets";
const API_BOOKINGS = "http://localhost:8080/api/bookings";
const API_PAYMENTS = "http://localhost:8080/api/payments";

const AdminDashboard = () => {
  const [customers, setCustomers] = useState([]);
  const [marketOwners, setMarketOwners] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [popularityChart, setPopularityChart] = useState(null);
  const [ownerPieChart, setOwnerPieChart] = useState(null);
  const [revenueChart, setRevenueChart] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [custRes, ownerRes, marketRes, bookingsRes, paymentsRes] = await Promise.all([
        axios.get(API_CUSTOMERS),
        axios.get(API_MARKET_OWNERS),
        axios.get(API_MARKETS),
        axios.get(API_BOOKINGS),
        axios.get(API_PAYMENTS)
      ]);

      setCustomers(custRes.data);
      setMarketOwners(ownerRes.data);
      setMarkets(marketRes.data);

      const bookings = bookingsRes.data;
      const payments = paymentsRes.data;

      // Market Popularity (Top 5 by bookings)
      const marketPopularity = marketRes.data.map(market => {
        const count = bookings.filter(b => b.marketId === market.id).length;
        return { name: market.name, count };
      });
      const sortedMarkets = marketPopularity.sort((a, b) => b.count - a.count).slice(0, 5);
      setPopularityChart({
        labels: sortedMarkets.map(m => m.name),
        datasets: [
          {
            label: "Number of Bookings",
            data: sortedMarkets.map(m => m.count),
            backgroundColor: "#0d6efd"
          }
        ]
      });

      // Pie Chart: Bookings per Owner
      const ownerBookings = marketOwners.map(owner => {
        const ownerMarkets = marketRes.data.filter(m => m.marketOwnerId === owner.id).map(m => m.id);
        const count = bookings.filter(b => ownerMarkets.includes(b.marketId)).length;
        return { owner: owner.fullName, count };
      }).filter(o => o.count > 0);

      setOwnerPieChart({
        labels: ownerBookings.map(o => o.owner),
        datasets: [
          {
            label: "Bookings Share",
            data: ownerBookings.map(o => o.count),
            backgroundColor: ["#0d6efd", "#198754", "#ffc107", "#dc3545", "#6f42c1"]
          }
        ]
      });

      // Payments Summary (Top 5 by revenue)
      const marketRevenueMap = {};

      payments.forEach(payment => {
        const booking = bookings.find(b => b.id === payment.bookingId);
        if (booking) {
          const market = marketRes.data.find(m => m.id === booking.marketId);
          if (market) {
            marketRevenueMap[market.name] = (marketRevenueMap[market.name] || 0) + payment.amount;
          }
        }
      });

      const revenueArray = Object.entries(marketRevenueMap).map(([name, amount]) => ({ name, amount }));
      const topRevenueMarkets = revenueArray.sort((a, b) => b.amount - a.amount).slice(0, 5);

      setRevenueChart({
        labels: topRevenueMarkets.map(m => m.name),
        datasets: [
          {
            label: "Total Revenue (TZS)",
            data: topRevenueMarkets.map(m => m.amount),
            backgroundColor: "#ffc107"
          }
        ]
      });

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4 bg-light">
          <div className="container-fluid">

            {/* Dashboard Stats */}
            <div className="row mb-4">
              <div className="col-md-4">
                <div className="card shadow-sm border-0 rounded-4 bg-primary text-white">
                  <div className="card-body d-flex align-items-center">
                    <i className="bi bi-people-fill display-5 me-3"></i>
                    <div>
                      <h5 className="mb-0">{customers.length}</h5>
                      <small>Registered Customers</small>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card shadow-sm border-0 rounded-4 bg-success text-white">
                  <div className="card-body d-flex align-items-center">
                    <i className="bi bi-person-badge-fill display-5 me-3"></i>
                    <div>
                      <h5 className="mb-0">{marketOwners.length}</h5>
                      <small>Market Owners</small>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card shadow-sm border-0 rounded-4 bg-warning text-white">
                  <div className="card-body d-flex align-items-center">
                    <i className="bi bi-shop display-5 me-3"></i>
                    <div>
                      <h5 className="mb-0">{markets.length}</h5>
                      <small>Registered Markets</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="row">
              <div className="col-lg-4 mb-4">
                <div className="card shadow-sm rounded-4">
                  <div className="card-header bg-success text-white">Market Popularity</div>
                  <div className="card-body">
                    {popularityChart ? <Bar data={popularityChart} /> : <p>No data available</p>}
                  </div>
                </div>
              </div>
              <div className="col-lg-4 mb-4">
                <div className="card shadow-sm rounded-4">
                  <div className="card-header bg-info text-white">Bookings per Market Owner</div>
                  <div className="card-body">
                    {ownerPieChart ? <Pie data={ownerPieChart} /> : <p>No data available</p>}
                  </div>
                </div>
              </div>
              <div className="col-lg-4 mb-4">
                <div className="card shadow-sm rounded-4">
                  <div className="card-header bg-warning text-dark">Revenue per Market</div>
                  <div className="card-body">
                    {revenueChart ? <Bar data={revenueChart} /> : <p>No data available</p>}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
