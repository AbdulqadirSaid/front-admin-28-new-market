// src/admin/AdminDashboard.js
import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminDashboard = () => {
  const [stats, setStats] = useState({});

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/admin/dashboard")
      .then((res) => setStats(res.data))
      .catch((err) => console.error("Error fetching stats:", err));
  }, []);

  return (
    <div className="container mt-5">
      <h2>Admin Dashboard</h2>
      <div className="row mt-4">
        <div className="col-md-6">
          <h5>Active Vendors</h5>
          <p>Jumbi: {stats.activeVendorsJumbi}</p>
          <p>Mwanakwerekwe: {stats.activeVendorsMwanakwerekwe}</p>
        </div>
        <div className="col-md-6">
          <h5>Products (Market Spaces)</h5>
          <p>Jumbi: {stats.productsJumbi}</p>
          <p>Mwanakwerekwe: {stats.productsMwanakwerekwe}</p>
        </div>
        <div className="col-md-6">
          <h5>Pending Bookings</h5>
          <p>Jumbi: {stats.pendingOrdersJumbi}</p>
          <p>Mwanakwerekwe: {stats.pendingOrdersMwanakwerekwe}</p>
        </div>
        <div className="col-md-6">
          <h5>Revenue This Month</h5>
          <p>Jumbi: ${stats.jumbiRevenueThisMonth}</p>
          <p>Mwanakwerekwe: ${stats.mwanakwerekweRevenueThisMonth}</p>
        </div>
        <div className="col-md-6">
          <h5>Customers</h5>
          <p>Total: {stats.totalCustomers}</p>
          <p>New Today: {stats.newRegistrationsToday}</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
