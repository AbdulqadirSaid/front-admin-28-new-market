import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = "http://localhost:8080/api/reports";

const ManageReports = () => {
  const [reportType, setReportType] = useState("summary");
  const [marketFilter, setMarketFilter] = useState("All");
  const [dateRange, setDateRange] = useState("last30days");
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [markets, setMarkets] = useState([]);

  useEffect(() => {
    const fetchMarkets = async () => {
      try {
        const response = await axios.get(`${API_URL}/markets`);
        setMarkets(response.data);
      } catch (err) {
        console.error("Failed to fetch markets:", err);
      }
    };
    fetchMarkets();
  }, []);

  const generateReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    setReportData(null);

    try {
      let startDate, endDate;
      const today = new Date();

      switch (dateRange) {
        case "last7days":
          startDate = new Date(today);
          startDate.setDate(today.getDate() - 7);
          break;
        case "last30days":
          startDate = new Date(today);
          startDate.setDate(today.getDate() - 30);
          break;
        case "thisMonth":
          startDate = new Date(today.getFullYear(), today.getMonth(), 1);
          break;
        case "lastMonth":
          startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
          endDate = new Date(today.getFullYear(), today.getMonth(), 0);
          break;
        default:
          startDate = new Date(today);
          startDate.setDate(today.getDate() - 30);
      }

      const formatDate = (date) => date.toISOString().split("T")[0];
      const selectedMarket = markets.find((m) => m.name === marketFilter);
      const params = {
        startDate: formatDate(startDate),
        endDate:
          dateRange === "lastMonth" ? formatDate(endDate) : formatDate(today),
        marketId: marketFilter === "All" ? "" : selectedMarket?.id || "",
      };

      let response;
      if (reportType === "summary") {
        response = await axios.get(`${API_URL}/summary`, { params });
      } else if (reportType === "bookings") {
        response = await axios.get(`${API_URL}/bookings`, { params });
      } else if (reportType === "revenue") {
        response = await axios.get(`${API_URL}/revenue`, { params });
      } else if (reportType === "occupancy") {
        response = await axios.get(`${API_URL}/occupancy`, { params });
      }

      setReportData({
        type: reportType,
        title: response.data.title,
        description: response.data.description,
        data: response.data.data,
      });
    } catch (err) {
      console.error("Report generation error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to generate report. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [reportType, marketFilter, dateRange, markets]);

  useEffect(() => {
    generateReport();
  }, [generateReport]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-TZ", {
      style: "currency",
      currency: "TZS",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handlePrint = () => window.print();

  const handleExport = (format) => {
    alert(`Exporting report as ${format.toUpperCase()}...`);
  };

  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: "#f5f7fa" }}>
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 overflow-auto p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <div className="container-fluid mt-4">
            <div className="card shadow-lg p-4 bg-white border-0 rounded-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h3 className="text-primary fw-bold display-6">
                    <i className="bi bi-clipboard-data me-3"></i>Market Reports
                  </h3>
                  <p className="text-muted">Generate and analyze market performance reports</p>
                </div>
                {reportData && (
                  <div className="btn-group">
                    <button className="btn btn-outline-primary" onClick={handlePrint}>
                      <i className="bi bi-printer me-2"></i>Print
                    </button>
                    <button className="btn btn-outline-success" onClick={() => handleExport("pdf")}>
                      <i className="bi bi-file-earmark-pdf me-2"></i>PDF
                    </button>
                    <button className="btn btn-outline-secondary" onClick={() => handleExport("excel")}>
                      <i className="bi bi-file-earmark-excel me-2"></i>Excel
                    </button>
                  </div>
                )}
              </div>

              {/* Filters */}
              <div className="row g-3 mb-4 align-items-end">
                <div className="col-md-4">
                  <label className="form-label">Report Type</label>
                  <select className="form-select" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                    <option value="summary">Market Summary</option>
                    <option value="bookings">Booking Trends</option>
                    <option value="revenue">Revenue Breakdown</option>
                    <option value="occupancy">Stall Occupancy</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Market</label>
                  <select className="form-select" value={marketFilter} onChange={(e) => setMarketFilter(e.target.value)}>
                    <option value="All">All Markets</option>
                    {markets.map((market) => (
                      <option key={market.id} value={market.name}>
                        {market.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Date Range</label>
                  <select className="form-select" value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
                    <option value="last7days">Last 7 Days</option>
                    <option value="last30days">Last 30 Days</option>
                    <option value="thisMonth">This Month</option>
                    <option value="lastMonth">Last Month</option>
                  </select>
                </div>
              </div>

              <hr className="my-4" />

              {/* Loading */}
              {loading && (
                <div className="d-flex justify-content-center my-5 py-5">
                  <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
                    <span className="visually-hidden">Generating Report...</span>
                  </div>
                  <p className="ms-3 lead text-muted">Generating Report...</p>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="alert alert-danger my-4" role="alert">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  {error}
                </div>
              )}

              {/* Report */}
              {!loading && !error && reportData && (
                <div className="report-display mt-4">
                  <div className="text-center mb-5">
                    <h4 className="text-secondary fw-bold">{reportData.title}</h4>
                    <p className="text-muted">{reportData.description}</p>
                    <p className="text-muted small">
                      Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
                    </p>
                  </div>

                  {reportType === "summary" && (
                    <div className="row g-4 mb-5">
                      {/* Summary Cards */}
                      <div className="col-md-6 col-lg-3">
                        <div className="card text-center bg-primary text-white shadow-sm h-100">
                          <div className="card-body">
                            <i className="bi bi-calendar-check fs-1 mb-2"></i>
                            <h5 className="card-title">Total Bookings</h5>
                            <p className="card-text fs-3 fw-bold">{reportData.data.totalBookings}</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6 col-lg-3">
                        <div className="card text-center bg-warning text-dark shadow-sm h-100">
                          <div className="card-body">
                            <i className="bi bi-hourglass fs-1 mb-2"></i>
                            <h5 className="card-title">Pending Bookings</h5>
                            <p className="card-text fs-3 fw-bold">{reportData.data.pendingBookings}</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6 col-lg-3">
                        <div className="card text-center bg-success text-white shadow-sm h-100">
                          <div className="card-body">
                            <i className="bi bi-cash-stack fs-1 mb-2"></i>
                            <h5 className="card-title">Total Revenue</h5>
                            <p className="card-text fs-3 fw-bold">
                              {formatCurrency(reportData.data.totalRevenue)}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6 col-lg-3">
                        <div className="card text-center bg-info text-white shadow-sm h-100">
                          <div className="card-body">
                            <i className="bi bi-graph-up fs-1 mb-2"></i>
                            <h5 className="card-title">Occupancy Rate</h5>
                            <p className="card-text fs-3 fw-bold">
                              {reportData.data.averageOccupancy}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Summary List */}
                      <div className="col-12">
                        <div className="card shadow-sm">
                          <div className="card-header bg-light">
                            <h5 className="mb-0">
                              <i className="bi bi-list-check me-2"></i>Key Performance Indicators
                            </h5>
                          </div>
                          <div className="card-body">
                            <ul className="list-group list-group-flush">
                              {reportData.data.summaryPoints.map((point, index) => (
                                <li key={index} className="list-group-item">
                                  <i className="bi bi-check-circle-fill text-success me-2"></i>
                                  {point}
                                </li>
                              ))}
                              <li className="list-group-item">
                                <i className="bi bi-star-fill text-warning me-2"></i>
                                Top performing market: <strong>{reportData.data.topPerformingMarket}</strong>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bookings Report */}
                  {reportType === "bookings" && (
                    <table className="table table-bordered table-hover">
                      <thead className="table-light">
                        <tr>
                          <th>Date</th>
                          <th>Number of Bookings</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.data.map((entry, i) => (
                          <tr key={i}>
                            <td>{entry.date}</td>
                            <td>{entry.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {/* Revenue Report */}
                  {reportType === "revenue" && (
                    <table className="table table-bordered table-hover">
                      <thead className="table-light">
                        <tr>
                          <th>Date</th>
                          <th>Revenue (TZS)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.data.map((entry, i) => (
                          <tr key={i}>
                            <td>{entry.date}</td>
                            <td>{formatCurrency(entry.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {/* Occupancy Report */}
                  {reportType === "occupancy" && (
                    <table className="table table-bordered table-hover">
                      <thead className="table-light">
                        <tr>
                          <th>Date</th>
                          <th>Occupancy Rate (%)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.data.map((entry, i) => (
                          <tr key={i}>
                            <td>{entry.date}</td>
                            <td>{entry.rate}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManageReports;
