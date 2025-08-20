import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import jsPDF from "jspdf";
import "jspdf-autotable";

const API_BASE_URL = "http://localhost:8080/api/reports";

const ManageReports = () => {
  const [reports, setReports] = useState([]);
  const [reportType, setReportType] = useState("SUMMARY");
  const [revenueSummary, setRevenueSummary] = useState({
    totalRevenue: 0,
    totalPayouts: 0,
    balance: 0,
    pendingPayouts: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReports(reportType);
  }, [reportType]);

  const fetchReports = async (type) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}?type=${type}`);
      setReports(response.data);

      if (type === "REVENUE" && response.data.summary) {
        setRevenueSummary(response.data.summary);
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("Market Report", 14, 15);

    if (reportType === "REVENUE") {
      doc.text("Revenue Summary", 14, 25);
      doc.autoTable({
        startY: 30,
        head: [["Total Revenue", "Total Payouts", "Balance", "Pending Payouts"]],
        body: [
          [
            `Tsh ${revenueSummary.totalRevenue.toLocaleString()}`,
            `Tsh ${revenueSummary.totalPayouts.toLocaleString()}`,
            `Tsh ${revenueSummary.balance.toLocaleString()}`,
            `Tsh ${revenueSummary.pendingPayouts.toLocaleString()}`,
          ],
        ],
      });
    }

    if (reports.length > 0) {
      const keys = Object.keys(reports[0]);
      const body = reports.map((r) => keys.map((k) => r[k]));
      doc.autoTable({
        startY: doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 50,
        head: [keys],
        body,
      });
    }

    doc.save("market-report.pdf");
  };

  const formatTsh = (value) => `Tsh ${value.toLocaleString()}`;

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4">
          <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="fw-bold text-dark">Manage Reports</h2>
              <button
                className="btn btn-success shadow-sm"
                onClick={exportToPDF}
                disabled={loading || reports.length === 0}
              >
                <i className="bi bi-file-earmark-pdf me-2"></i>Export PDF
              </button>
            </div>

            {/* Summary Cards (Total Payouts imeondolewa kwenye UI) */}
            {reportType === "REVENUE" && (
              <div className="row g-3 mb-4">
                {[
                  {
                    label: "Total Revenue",
                    value: revenueSummary.totalRevenue,
                    icon: "graph-up-arrow",
                  },
                  {
                    label: "Current Balance",
                    value: revenueSummary.balance,
                    icon: "wallet2",
                  },
                  {
                    label: "Pending Payouts",
                    value: revenueSummary.pendingPayouts,
                    icon: "hourglass",
                  },
                ].map(({ label, value, icon }) => (
                  <div className="col-md-6 col-lg-3 d-flex" key={label}>
                    <div className="card text-center bg-warning-subtle flex-fill shadow-sm border-0 rounded-3 animate__animated animate__fadeInUp">
                      <div className="card-body p-3">
                        <i className={`bi bi-${icon} fs-4 mb-1`} />
                        <h6 className="card-title text-dark">{label}</h6>
                        <p className="card-text fs-5 fw-bold text-dark">
                          {formatTsh(value)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Filters */}
            <div className="card shadow-sm border-0 mb-4 rounded-3">
              <div className="card-body">
                <div className="row g-3 align-items-end">
                  <div className="col-md-4">
                    <label className="form-label fw-semibold text-dark">
                      Report Type
                    </label>
                    <select
                      className="form-select"
                      value={reportType}
                      onChange={(e) => setReportType(e.target.value)}
                    >
                      <option value="SUMMARY">Summary</option>
                      <option value="BOOKINGS">Bookings</option>
                      <option value="REVENUE">Revenue</option>
                      <option value="OCCUPANCY">Occupancy</option>
                    </select>
                  </div>
                  <div className="col-md-2">
                    <button
                      className="btn btn-primary w-100"
                      onClick={() => fetchReports(reportType)}
                      disabled={loading}
                    >
                      {loading ? "Loading..." : "Generate"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Reports Table */}
            <div className="card shadow-sm border-0 rounded-3">
              <div className="card-body">
                {loading ? (
                  <p>Loading reports...</p>
                ) : reports.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">
                      <thead className="table-dark">
                        <tr>
                          {Object.keys(reports[0]).map((key) => (
                            <th key={key}>{key}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {reports.map((report, idx) => (
                          <tr key={idx}>
                            {Object.values(report).map((val, i) => (
                              <td key={i}>{val}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>No reports available.</p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManageReports;
