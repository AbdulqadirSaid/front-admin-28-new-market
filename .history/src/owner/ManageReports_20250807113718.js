// src/owner/ManageReports.js
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = "http://localhost:8080/api";

const ManageReports = () => {
  const [reportType, setReportType] = useState('summary');
  const [marketFilter, setMarketFilter] = useState('All');
  const [dateRange, setDateRange] = useState('last30days');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [markets, setMarkets] = useState([]);

  // Fetch markets on component mount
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
      // Determine the date range for the API call
      let startDate, endDate;
      const today = new Date();
      
      switch(dateRange) {
        case 'last7days':
          startDate = new Date(today);
          startDate.setDate(today.getDate() - 7);
          break;
        case 'last30days':
          startDate = new Date(today);
          startDate.setDate(today.getDate() - 30);
          break;
        case 'thisMonth':
          startDate = new Date(today.getFullYear(), today.getMonth(), 1);
          break;
        case 'lastMonth':
          startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
          endDate = new Date(today.getFullYear(), today.getMonth(), 0);
          break;
        default:
          startDate = new Date(today);
          startDate.setDate(today.getDate() - 30);
      }

      // Format dates for API
      const formatDate = (date) => date.toISOString().split('T')[0];
      const params = {
        startDate: formatDate(startDate),
        endDate: dateRange === 'lastMonth' ? formatDate(endDate) : formatDate(today),
        marketId: marketFilter === 'All' ? '' : markets.find(m => m.name === marketFilter)?.id
      };

      let response;
      if (reportType === 'summary') {
        response = await axios.get(`${API_URL}/reports/summary`, { params });
      } else if (reportType === 'bookings') {
        response = await axios.get(`${API_URL}/reports/bookings`, { params });
      } else if (reportType === 'revenue') {
        response = await axios.get(`${API_URL}/reports/revenue`, { params });
      } else if (reportType === 'occupancy') {
        response = await axios.get(`${API_URL}/reports/occupancy`, { params });
      }

      setReportData({
        type: reportType,
        title: response.data.title,
        description: response.data.description,
        data: response.data.data
      });

    } catch (err) {
      console.error("Report generation error:", err);
      setError(err.response?.data?.message || "Failed to generate report. Please try again.");
      
      // Fallback to sample data if API fails (for demo purposes)
      if (process.env.NODE_ENV === 'development') {
        console.warn("Using sample data due to API failure");
        setReportData(generateSampleData());
      }
    } finally {
      setLoading(false);
    }
  }, [dateRange, marketFilter, markets, reportType, generateSampleData]);

  // Generate sample data for development
  const generateSampleData = () => {
    const marketName = marketFilter === 'All' ? 'all markets' : marketFilter;
    const period = dateRange.replace('last', 'Last ').replace('days', ' Days')
                  .replace('Month', ' Month').replace('this', 'This ');
    
    if (reportType === 'summary') {
      return {
        type: 'summary',
        title: "Market Performance Summary",
        description: `Overall performance for ${marketName} over the ${period} period.`,
        data: {
          totalBookings: 150,
          pendingBookings: 15,
          totalRevenue: 2500000,
          averageOccupancy: '85%',
          topPerformingMarket: markets[0]?.name || 'Jumbi Market',
          summaryPoints: [
            "Market activity has been consistent.",
            "Revenue shows steady growth.",
            "Pending bookings require timely action."
          ]
        }
      };
    } else if (reportType === 'bookings') {
      return {
        type: 'bookings',
        title: "Booking Trends",
        description: `Detailed booking trends for ${marketName} over the ${period} period.`,
        data: {
          marketBookings: markets.map(market => ({
            market: market.name,
            total: Math.floor(Math.random() * 100) + 50,
            pending: Math.floor(Math.random() * 10) + 5,
            approved: Math.floor(Math.random() * 90) + 40
          })).filter(m => marketFilter === 'All' || m.market === marketFilter),
          recentBookings: [
            { id: 'BKG001', vendor: 'Mama Amina Spices', market: markets[0]?.name || 'Jumbi Market', date: new Date().toISOString().split('T')[0], status: 'Pending' },
            { id: 'BKG004', vendor: 'Ali\'s Fish Stall', market: markets[1]?.name || 'Mwanakwerekwe Market', date: new Date().toISOString().split('T')[0], status: 'Pending' }
          ]
        }
      };
    } else if (reportType === 'revenue') {
      return {
        type: 'revenue',
        title: "Revenue Breakdown",
        description: `Revenue details for ${marketName} over the ${period} period.`,
        data: {
          monthlyRevenue: [
            { month: 'Jan', amount: 400000 },
            { month: 'Feb', amount: 450000 },
            { month: 'Mar', amount: 500000 },
            { month: 'Apr', amount: 550000 },
            { month: 'May', amount: 600000 },
            { month: 'Jun', amount: 700000 }
          ],
          highestRevenueDay: { 
            date: new Date().toISOString().split('T')[0], 
            amount: 120000 
          }
        }
      };
    } else if (reportType === 'occupancy') {
      return {
        type: 'occupancy',
        title: "Stall Occupancy Rate",
        description: `Current stall occupancy status for ${marketName}.`,
        data: {
          occupiedStalls: 120,
          availableStalls: 30,
          totalStalls: 150,
          occupancyPercentage: '80.00%'
        }
      };
    }
  };

  useEffect(() => {
    generateReport();
  }, [generateReport]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-TZ', {
      style: 'currency',
      currency: 'TZS',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = (format) => {
    alert(`Exporting report as ${format.toUpperCase()}...`);
    // In a real app, you would implement actual export functionality here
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
                    <button className="btn btn-outline-success" onClick={() => handleExport('pdf')}>
                      <i className="bi bi-file-earmark-pdf me-2"></i>PDF
                    </button>
                    <button className="btn btn-outline-secondary" onClick={() => handleExport('excel')}>
                      <i className="bi bi-file-earmark-excel me-2"></i>Excel
                    </button>
                  </div>
                )}
              </div>

              {/* Report Filters */}
              <div className="row g-3 mb-4 align-items-end">
                <div className="col-md-4">
                  <label htmlFor="reportType" className="form-label">Report Type</label>
                  <select
                    id="reportType"
                    className="form-select"
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                  >
                    <option value="summary">Market Summary</option>
                    <option value="bookings">Booking Trends</option>
                    <option value="revenue">Revenue Breakdown</option>
                    <option value="occupancy">Stall Occupancy</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label htmlFor="marketFilter" className="form-label">Market</label>
                  <select
                    id="marketFilter"
                    className="form-select"
                    value={marketFilter}
                    onChange={(e) => setMarketFilter(e.target.value)}
                  >
                    <option value="All">All Markets</option>
                    {markets.map(market => (
                      <option key={market.id} value={market.name}>{market.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label htmlFor="dateRange" className="form-label">Date Range</label>
                  <select
                    id="dateRange"
                    className="form-select"
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                  >
                    <option value="last7days">Last 7 Days</option>
                    <option value="last30days">Last 30 Days</option>
                    <option value="thisMonth">This Month</option>
                    <option value="lastMonth">Last Month</option>
                  </select>
                </div>
              </div>

              <hr className="my-4" />

              {loading && (
                <div className="d-flex justify-content-center my-5 py-5">
                  <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                    <span className="visually-hidden">Generating Report...</span>
                  </div>
                  <p className="ms-3 lead text-muted">Generating Report...</p>
                </div>
              )}

              {error && (
                <div className="alert alert-danger my-4" role="alert">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  {error}
                </div>
              )}

              {!loading && !error && reportData && (
                <div className="report-display mt-4">
                  <div className="text-center mb-5">
                    <h4 className="text-secondary fw-bold">{reportData.title}</h4>
                    <p className="text-muted">{reportData.description}</p>
                    <p className="text-muted small">
                      Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
                    </p>
                  </div>

                  {/* Summary Report */}
                  {reportType === 'summary' && (
                    <div className="row g-4 mb-5">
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
                            <p className="card-text fs-3 fw-bold">{formatCurrency(reportData.data.totalRevenue)}</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6 col-lg-3">
                        <div className="card text-center bg-info text-white shadow-sm h-100">
                          <div className="card-body">
                            <i className="bi bi-graph-up fs-1 mb-2"></i>
                            <h5 className="card-title">Occupancy Rate</h5>
                            <p className="card-text fs-3 fw-bold">{reportData.data.averageOccupancy}</p>
                          </div>
                        </div>
                      </div>

                      <div className="col-12">
                        <div className="card shadow-sm">
                          <div className="card-header bg-light">
                            <h5 className="mb-0">
                              <i className="bi bi-list-check me-2"></i>
                              Key Performance Indicators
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
                  {reportType === 'bookings' && (
                    <div className="row">
                      <div className="col-lg-6 mb-4">
                        <div className="card shadow-sm h-100">
                          <div className="card-header bg-light">
                            <h5 className="mb-0">
                              <i className="bi bi-shop me-2"></i>
                              Bookings by Market
                            </h5>
                          </div>
                          <div className="card-body">
                            <div className="table-responsive">
                              <table className="table table-hover">
                                <thead>
                                  <tr>
                                    <th>Market</th>
                                    <th className="text-end">Total</th>
                                    <th className="text-end">Pending</th>
                                    <th className="text-end">Approved</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {reportData.data.marketBookings.map((market, index) => (
                                    <tr key={index}>
                                      <td>{market.market}</td>
                                      <td className="text-end">{market.total}</td>
                                      <td className="text-end">
                                        <span className="badge bg-warning text-dark">
                                          {market.pending}
                                        </span>
                                      </td>
                                      <td className="text-end">
                                        <span className="badge bg-success">
                                          {market.approved}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-lg-6 mb-4">
                        <div className="card shadow-sm h-100">
                          <div className="card-header bg-light">
                            <h5 className="mb-0">
                              <i className="bi bi-clock-history me-2"></i>
                              Recent Booking Activities
                            </h5>
                          </div>
                          <div className="card-body">
                            <div className="list-group">
                              {reportData.data.recentBookings.map((booking, index) => (
                                <div key={index} className="list-group-item">
                                  <div className="d-flex justify-content-between">
                                    <div>
                                      <strong>#{booking.id}</strong> - {booking.vendor}
                                      <div className="text-muted small">
                                        {booking.market} • {new Date(booking.date).toLocaleDateString()}
                                      </div>
                                    </div>
                                    <span className={`badge ${booking.status === 'Pending' ? 'bg-warning text-dark' : 'bg-success'}`}>
                                      {booking.status}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Revenue Report */}
                  {reportType === 'revenue' && (
                    <div className="row">
                      <div className="col-lg-8 mb-4">
                        <div className="card shadow-sm">
                          <div className="card-header bg-light">
                            <h5 className="mb-0">
                              <i className="bi bi-bar-chart me-2"></i>
                              Monthly Revenue Trend
                            </h5>
                          </div>
                          <div className="card-body">
                            <div className="table-responsive">
                              <table className="table">
                                <thead>
                                  <tr>
                                    <th>Month</th>
                                    <th className="text-end">Amount (TZS)</th>
                                    <th className="text-end">Change</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {reportData.data.monthlyRevenue.map((item, index) => {
                                    const prevAmount = index > 0 ? reportData.data.monthlyRevenue[index - 1].amount : 0;
                                    const change = prevAmount > 0 ? ((item.amount - prevAmount) / prevAmount * 100) : 0;
                                    
                                    return (
                                      <tr key={index}>
                                        <td>{item.month}</td>
                                        <td className="text-end">{formatCurrency(item.amount)}</td>
                                        <td className="text-end">
                                          <span className={`badge ${change >= 0 ? 'bg-success' : 'bg-danger'}`}>
                                            {change >= 0 ? '+' : ''}{change.toFixed(1)}%
                                          </span>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-lg-4 mb-4">
                        <div className="card shadow-sm h-100">
                          <div className="card-header bg-light">
                            <h5 className="mb-0">
                              <i className="bi bi-trophy me-2"></i>
                              Performance Highlights
                            </h5>
                          </div>
                          <div className="card-body">
                            <div className="alert alert-success">
                              <h6>
                                <i className="bi bi-arrow-up-circle-fill me-2"></i>
                                Highest Revenue Day
                              </h6>
                              <p className="mb-1">
                                <strong>{new Date(reportData.data.highestRevenueDay.date).toLocaleDateString()}</strong>
                              </p>
                              <p className="mb-0 fs-5">
                                {formatCurrency(reportData.data.highestRevenueDay.amount)}
                              </p>
                            </div>

                            <div className="alert alert-info mt-3">
                              <h6>
                                <i className="bi bi-calendar-week me-2"></i>
                                Best Performing Day
                              </h6>
                              <p className="mb-1">
                                <strong>Fridays</strong> average {formatCurrency(95000)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Occupancy Report */}
                  {reportType === 'occupancy' && (
                    <div className="row justify-content-center">
                      <div className="col-lg-8">
                        <div className="card shadow-sm">
                          <div className="card-header bg-light">
                            <h5 className="mb-0">
                              <i className="bi bi-house-door me-2"></i>
                              Stall Occupancy Status
                            </h5>
                          </div>
                          <div className="card-body">
                            <div className="row">
                              <div className="col-md-6">
                                <div className="d-flex align-items-center mb-4">
                                  <div className="flex-shrink-0">
                                    <div className="bg-primary text-white rounded-circle p-3">
                                      <i className="bi bi-house-check fs-2"></i>
                                    </div>
                                  </div>
                                  <div className="flex-grow-1 ms-3">
                                    <h5 className="mb-0">{reportData.data.occupiedStalls}</h5>
                                    <p className="text-muted mb-0">Occupied Stalls</p>
                                  </div>
                                </div>

                                <div className="d-flex align-items-center">
                                  <div className="flex-shrink-0">
                                    <div className="bg-success text-white rounded-circle p-3">
                                      <i className="bi bi-house fs-2"></i>
                                    </div>
                                  </div>
                                  <div className="flex-grow-1 ms-3">
                                    <h5 className="mb-0">{reportData.data.availableStalls}</h5>
                                    <p className="text-muted mb-0">Available Stalls</p>
                                  </div>
                                </div>
                              </div>

                              <div className="col-md-6">
                                <div className="d-flex justify-content-center align-items-center h-100">
                                  <div className="text-center">
                                    <div className="position-relative" style={{ width: '150px', height: '150px' }}>
                                      <div className="position-absolute top-0 start-0 w-100 h-100">
                                        <svg viewBox="0 0 36 36" className="circular-chart">
                                          <path
                                            className="circle-bg"
                                            d="M18 2.0845
                                              a 15.9155 15.9155 0 0 1 0 31.831
                                              a 15.9155 15.9155 0 0 1 0 -31.831"
                                          />
                                          <path
                                            className="circle-primary"
                                            strokeDasharray={`${reportData.data.occupancyPercentage.replace('%', '')}, 100`}
                                            d="M18 2.0845
                                              a 15.9155 15.9155 0 0 1 0 31.831
                                              a 15.9155 15.9155 0 0 1 0 -31.831"
                                          />
                                        </svg>
                                      </div>
                                      <div className="position-absolute top-50 start-50 translate-middle">
                                        <h2 className="mb-0">{reportData.data.occupancyPercentage}</h2>
                                        <small className="text-muted">Occupancy Rate</small>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="mt-4">
                              <h6>Occupancy by Floor</h6>
                              <div className="table-responsive">
                                <table className="table table-sm">
                                  <thead>
                                    <tr>
                                      <th>Floor</th>
                                      <th>Occupied</th>
                                      <th>Available</th>
                                      <th>Total</th>
                                      <th>Rate</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr>
                                      <td>Ground Floor</td>
                                      <td>45</td>
                                      <td>5</td>
                                      <td>50</td>
                                      <td>
                                        <div className="progress" style={{ height: '20px' }}>
                                          <div 
                                            className="progress-bar bg-success" 
                                            role="progressbar" 
                                            style={{ width: '90%' }}
                                            aria-valuenow={90}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                          >
                                            90%
                                          </div>
                                        </div>
                                      </td>
                                    </tr>
                                    <tr>
                                      <td>First Floor</td>
                                      <td>40</td>
                                      <td>10</td>
                                      <td>50</td>
                                      <td>
                                        <div className="progress" style={{ height: '20px' }}>
                                          <div 
                                            className="progress-bar bg-info" 
                                            role="progressbar" 
                                            style={{ width: '80%' }}
                                            aria-valuenow={80}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                          >
                                            80%
                                          </div>
                                        </div>
                                      </td>
                                    </tr>
                                    <tr>
                                      <td>Second Floor</td>
                                      <td>35</td>
                                      <td>15</td>
                                      <td>50</td>
                                      <td>
                                        <div className="progress" style={{ height: '20px' }}>
                                          <div 
                                            className="progress-bar bg-warning" 
                                            role="progressbar" 
                                            style={{ width: '70%' }}
                                            aria-valuenow={70}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                          >
                                            70%
                                          </div>
                                        </div>
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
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