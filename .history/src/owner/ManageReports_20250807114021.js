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
    } finally {
      setLoading(false);
    }
  }, [reportType, marketFilter, dateRange, markets]);

  useEffect(() => {
    generateReport();
  }, [generateReport]);

  // Other functions remain unchanged...

  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: "#f5f7fa" }}>
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 overflow-auto p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <div className="container-fluid mt-4">
            <div className="card shadow-lg p-4 bg-white border-0 rounded-4">
              {/* Remaining JSX code... */}
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManageReports;
