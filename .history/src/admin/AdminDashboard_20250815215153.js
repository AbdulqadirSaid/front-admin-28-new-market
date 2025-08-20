import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { Bar, Pie } from "react-chartjs-2";
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement } from "chart.js";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement);

const API_CUSTOMERS = "http://localhost:8080/api/customers";
const API_MARKET_OWNERS = "http://localhost:8080/api/market-owners";
const API_MARKETS = "http://localhost:8080/api/markets";

const AdminDashboard = () => {
  const [customers, setCustomers] = useState([]);
  const [marketOwners, setMarketOwners] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [custRes, ownerRes, marketRes] = await Promise.all([
        axios.get(API_CUSTOMERS),
        axios.get(API_MARKET_OWNERS),
        axios.get(API_MARKETS),
      ]);
      setCustomers(custRes.data);
      setMarketOwners(ownerRes.data);
      setMarkets(marketRes.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Chart Data
  const pieData = {
    labels: ["Customers", "Market Owners", "Markets"],
    datasets: [
      {
        data: [customers.length, marketOwners.length, markets.length],
        backgroundColor: ["#0d6efd", "#198754", "#ffc107"],
        hoverBackgroundColor: ["#0b5ed7", "#157347", "#e0a800"],
      },
    ],
  };

  const barData = {
    labels: markets.map((m) => m.name).slice(0, 5),
    datasets: [
      {
        label: "Market Popularity (Random Data)",
        data: markets.slice(0, 5).map(() => Math.floor(Math.random() * 100) + 1),
        backgroundColor: "#0d6efd",
      },
    ],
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
            {/* Summary Cards */}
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
            <div className="row mb-4">
              <div className="col-lg-6 mb-4">
                <div className="card shadow-sm rounded-4">
                  <div className="card-header bg-primary text-white">
                    System Overview
                  </div>
                  <div className="card-body">
                    <Pie data={pieData} />
                  </div>
                </div>
              </div>
              <div className="col-lg-6 mb-4">
                <div className="card shadow-sm rounded-4">
                  <div className="card-header bg-success text-white">
                    Market Popularity
                  </div>
                  <div className="card-body">
                    <Bar data={barData} />
                  </div>
                </div>
              </div>
            </div>

            {/* Data Tables */}
            <div className="row">
              {/* Customers Table */}
              <div className="col-lg-4 mb-4">
                <div className="card shadow-sm rounded-4">
                  <div className="card-header bg-primary text-white">
                    Customers
                  </div>
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customers.slice(0, 5).map((c) => (
                          <tr key={c.id}>
                            <td>{c.fullName}</td>
                            <td>{c.email}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="card-footer text-end">
                    <a href="/manage-customers" className="btn btn-sm btn-outline-primary">
                      View All
                    </a>
                  </div>
                </div>
              </div>

              {/* Market Owners Table */}
              <div className="col-lg-4 mb-4">
                <div className="card shadow-sm rounded-4">
                  <div className="card-header bg-success text-white">
                    Market Owners
                  </div>
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                        </tr>
                      </thead>
                      <tbody>
                        {marketOwners.slice(0, 5).map((o) => (
                          <tr key={o.id}>
                            <td>{o.fullName}</td>
                            <td>{o.email}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="card-footer text-end">
                    <a href="/manage-market-owners" className="btn btn-sm btn-outline-success">
                      View All
                    </a>
                  </div>
                </div>
              </div>

              {/* Markets Table */}
              <div className="col-lg-4 mb-4">
                <div className="card shadow-sm rounded-4">
                  <div className="card-header bg-warning text-white">
                    Markets
                  </div>
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Location</th>
                        </tr>
                      </thead>
                      <tbody>
                        {markets.slice(0, 5).map((m) => (
                          <tr key={m.id}>
                            <td>{m.name}</td>
                            <td>{m.location}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="card-footer text-end">
                    <a href="/owner-market-management" className="btn btn-sm btn-outline-warning">
                      View All
                    </a>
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
