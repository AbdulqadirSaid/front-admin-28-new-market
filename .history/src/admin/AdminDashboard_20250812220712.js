import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { Outlet } from "react-router-dom";
import axios from "axios";
import { Spinner, Alert } from "react-bootstrap";
import "animate.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/dashboard";

const Dashboard = () => {
    // 📊 State to hold Key Performance Indicators (KPIs)
    const [kpis, setKpis] = useState({
        productsJumbi: 0,
        productsMwanakwerekwe: 0,
        pendingOrdersJumbi: 0,
        pendingOrdersMwanakwerekwe: 0,
        totalCustomers: 0,
        newRegistrationsToday: 0,
        jumbiRevenueThisMonth: "Tsh 0",
        mwanakwerekweRevenueThisMonth: "Tsh 0",
    });
    // 📝 State to hold recent activity logs
    const [recentActivities, setRecentActivities] = useState([]);
    // 🔄 State to manage loading status
    const [loading, setLoading] = useState(true);
    // ❗ State to hold any error messages
    const [error, setError] = useState(null);
    const userRole = "Admin";

    // 🚀 useEffect hook to fetch data when the component mounts
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);

                // Fetch KPI data from your backend
                const kpisResponse = await axios.get(`${API_BASE_URL}/kpis`);
                setKpis(kpisResponse.data);

                // Fetch recent activities data
                const activitiesResponse = await axios.get(`${API_BASE_URL}/activities`);
                setRecentActivities(activitiesResponse.data);

                setError(null);
            } catch (err) {
                console.error("Failed to fetch dashboard data:", err);
                setError("Failed to load dashboard data. Please try again later.");
                toast.error("Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []); // The empty dependency array [] ensures this runs only once

    const getStatusBadgeVariant = (type) => {
        switch (type) {
            case "success":
                return "bi-arrow-right-short text-success";
            case "info":
                return "bi-arrow-right-short text-info";
            case "primary":
                return "bi-arrow-right-short text-primary";
            default:
                return "bi-arrow-right-short text-muted";
        }
    };

    return (
        <div className="d-flex flex-column vh-100" style={{ backgroundColor: "#e9ecef" }}>
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar userRole={userRole} />
                <main className="flex-grow-1 p-3 overflow-auto">
                    <div className="container-fluid h-100 d-flex flex-column">
                        <h1 className="mb-2 display-6 text-primary fw-bold">
                            <i className="bi bi-shop-window me-2"></i>Zanzibar e-Market Overview
                        </h1>
                        <p className="lead text-muted mb-3 fs-6">
                            Key operational insights for <strong>Jumbi & Mwanakwerekwe Markets</strong>.
                        </p>

                        {/* Conditional Rendering: Show loading, error, or content */}
                        {loading ? (
                            <div className="text-center my-5">
                                <Spinner animation="border" role="status" />
                                <p className="mt-2">Loading dashboard data...</p>
                            </div>
                        ) : error ? (
                            <Alert variant="danger" className="text-center">
                                {error}
                            </Alert>
                        ) : (
                            <>
                                {/* KPI Cards */}
                                <section className="row mb-3 g-2 flex-grow-0">
                                    <div className="col-lg-4 col-md-6">
                                        <div className="card shadow-sm p-3 bg-white rounded-3 h-100">
                                            <h6 className="mb-2 text-secondary">
                                                <i className="bi bi-box-seam me-1"></i>Products in Jumbi
                                            </h6>
                                            <p className="card-text fs-3 fw-bold text-primary mb-0">{kpis.productsJumbi}</p>
                                        </div>
                                    </div>
                                    <div className="col-lg-4 col-md-6">
                                        <div className="card shadow-sm p-3 bg-white rounded-3 h-100">
                                            <h6 className="mb-2 text-secondary">
                                                <i className="bi bi-box-seam me-1"></i>Products in Mwanakwerekwe
                                            </h6>
                                            <p className="card-text fs-3 fw-bold text-primary mb-0">{kpis.productsMwanakwerekwe}</p>
                                        </div>
                                    </div>
                                    <div className="col-lg-4 col-md-6">
                                        <div className="card shadow-sm p-3 bg-white rounded-3 h-100">
                                            <h6 className="mb-2 text-secondary">
                                                <i className="bi bi-clock-history me-1"></i>Pending Orders Jumbi
                                            </h6>
                                            <p className="card-text fs-3 fw-bold text-danger mb-0">{kpis.pendingOrdersJumbi}</p>
                                        </div>
                                    </div>
                                    <div className="col-lg-4 col-md-6">
                                        <div className="card shadow-sm p-3 bg-white rounded-3 h-100">
                                            <h6 className="mb-2 text-secondary">
                                                <i className="bi bi-clock-history me-1"></i>Pending Orders Mwanakwerekwe
                                            </h6>
                                            <p className="card-text fs-3 fw-bold text-danger mb-0">{kpis.pendingOrdersMwanakwerekwe}</p>
                                        </div>
                                    </div>
                                    <div className="col-lg-4 col-md-6">
                                        <div className="card shadow-sm p-3 bg-white rounded-3 h-100">
                                            <h6 className="mb-2 text-secondary">
                                                <i className="bi bi-people me-1"></i>Total Customers
                                            </h6>
                                            <p className="card-text fs-3 fw-bold text-primary mb-0">{kpis.totalCustomers}</p>
                                        </div>
                                    </div>
                                    <div className="col-lg-4 col-md-6">
                                        <div className="card shadow-sm p-3 bg-white rounded-3 h-100">
                                            <h6 className="mb-2 text-secondary">
                                                <i className="bi bi-person-plus me-1"></i>New Registrations Today
                                            </h6>
                                            <p className="card-text fs-3 fw-bold text-success mb-0">{kpis.newRegistrationsToday}</p>
                                        </div>
                                    </div>
                                    <div className="col-lg-4 col-md-6">
                                        <div className="card shadow-sm p-3 bg-white rounded-3 h-100">
                                            <h6 className="mb-2 text-secondary">
                                                <i className="bi bi-cash me-1"></i>Revenue This Month (Jumbi)
                                            </h6>
                                            <p className="card-text fs-3 fw-bold text-primary mb-0">{kpis.jumbiRevenueThisMonth}</p>
                                        </div>
                                    </div>
                                    <div className="col-lg-4 col-md-6">
                                        <div className="card shadow-sm p-3 bg-white rounded-3 h-100">
                                            <h6 className="mb-2 text-secondary">
                                                <i className="bi bi-cash me-1"></i>Revenue This Month (Mwanakwerekwe)
                                            </h6>
                                            <p className="card-text fs-3 fw-bold text-primary mb-0">{kpis.mwanakwerekweRevenueThisMonth}</p>
                                        </div>
                                    </div>
                                </section>

                                {/* Recent Activity Log */}
                                <section className="mb-3 animate__animated animate__fadeInUp flex-grow-0">
                                    <h6 className="mb-2 text-primary">
                                        <i className="bi bi-clock-history me-1"></i>Recent Activity Log
                                    </h6>
                                    <div className="card shadow-sm p-3 bg-white rounded-3">
                                        <div className="card-body p-2">
                                            <ul className="list-group list-group-flush small">
                                                {recentActivities.map((activity) => (
                                                    <li
                                                        key={activity.id}
                                                        className="list-group-item d-flex justify-content-between align-items-center py-1"
                                                    >
                                                        <span className="d-flex align-items-center">
                                                            <i className={`${getStatusBadgeVariant(activity.type)} me-2`}></i>
                                                            {activity.text}
                                                        </span>
                                                        <small className="text-muted">{activity.time}</small>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </section>

                                {/* Quick Actions */}
                                <section className="mb-0 animate__animated animate__fadeInUp flex-grow-0">
                                    <h6 className="mb-2 text-primary">
                                        <i className="bi bi-tools me-1"></i>Quick Actions
                                    </h6>
                                    <div className="row g-2">
                                        <div className="col-md-4 col-sm-12">
                                            <button className="btn btn-sm btn-success w-100 shadow-sm rounded-3 py-2">
                                                <i className="bi bi-person-plus me-1"></i>New Vendor
                                            </button>
                                        </div>
                                        <div className="col-md-4 col-sm-12">
                                            <button className="btn btn-sm btn-info text-white w-100 shadow-sm rounded-3 py-2">
                                                <i className="bi bi-file-earmark-spreadsheet me-1"></i>
                                                Market Reports
                                            </button>
                                        </div>
                                        <div className="col-md-4 col-sm-12">
                                            <button className="btn btn-sm btn-secondary w-100 shadow-sm rounded-3 py-2">
                                                <i className="bi bi-database-gear me-1"></i>Data Management
                                            </button>
                                        </div>
                                    </div>
                                </section>
                            </>
                        )}
                        <Outlet />
                    </div>
                </main>
            </div>
            <Footer />
            <ToastContainer position="top-right" autoClose={2000} />
        </div>
    );
};

export default Dashboard;