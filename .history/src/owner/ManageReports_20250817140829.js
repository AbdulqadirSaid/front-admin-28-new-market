import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const API_URL = "http://localhost:8080/api";

const ManageReports = () => {
  const [markets, setMarkets] = useState([]);
  const [selectedMarket, setSelectedMarket] = useState("");
  const [floors, setFloors] = useState([]);
  const [selectedFloor, setSelectedFloor] = useState("");
  const [spaceTypes, setSpaceTypes] = useState([]);
  const [selectedSpaceType, setSelectedSpaceType] = useState("");
  const [dateRange, setDateRange] = useState("last7days");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      const res = await axios.get(`${API_URL}/markets`);
      setMarkets(res.data);
    } catch (err) {
      alert("Failed to fetch markets");
    }
  };

  const handleMarketChange = async (e) => {
    const marketId = e.target.value;
    setSelectedMarket(marketId);
    setSelectedFloor("");
    setSelectedSpaceType("");
    setFloors([]);
    setSpaceTypes([]);

    if (!marketId) return;

    try {
      const res = await axios.get(`${API_URL}/floors/market/${marketId}`);
      setFloors(res.data);
    } catch (err) {
      console.error("Failed to fetch floors:", err);
      alert("Failed to fetch floors");
    }
  };

  const handleFloorChange = async (e) => {
    const floorId = e.target.value;
    setSelectedFloor(floorId);
    setSelectedSpaceType("");
    setSpaceTypes([]);

    if (!floorId) return;

    try {
      const res = await axios.get(`${API_URL}/market-spaces/by-floor/${floorId}`);
      const types = [...new Set(res.data.map(space => space.type))];
      setSpaceTypes(types);
    } catch (err) {
      console.error("Failed to fetch space types:", err);
      alert("Failed to fetch space types");
    }
  };

  const handleFetchBookings = async () => {
    if (!selectedMarket) return alert("Select market first");
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/bookings`);
      let filtered = res.data.filter(
        b => b.marketSpace.floor.market.id === parseInt(selectedMarket)
      );

      if (selectedFloor)
        filtered = filtered.filter(b => b.marketSpace.floor.id === parseInt(selectedFloor));

      if (selectedSpaceType)
        filtered = filtered.filter(b => b.marketSpace.type === selectedSpaceType);

      const today = new Date();
      if (dateRange === "last7days") {
        const past = new Date();
        past.setDate(today.getDate() - 7);
        filtered = filtered.filter(b => new Date(b.bookingDate) >= past);
      } else if (dateRange === "last30days") {
        const past = new Date();
        past.setDate(today.getDate() - 30);
        filtered = filtered.filter(b => new Date(b.bookingDate) >= past);
      } else if (dateRange === "thisMonth") {
        const month = today.getMonth();
        const year = today.getFullYear();
        filtered = filtered.filter(b => {
          const d = new Date(b.bookingDate);
          return d.getMonth() === month && d.getFullYear() === year;
        });
      }

      setBookings(filtered);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
      alert("Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  const handlePrintPDF = () => {
    if (bookings.length === 0) return alert("No bookings to print");

    const doc = new jsPDF();
    doc.text("Booking Report", 14, 20);
    autoTable(doc, {
      startY: 30,
      head: [["ID", "Market Space", "Type", "Customer", "Qty", "Start", "End", "Total Price"]],
      body: bookings.map(b => [
        b.id,
        b.marketSpace.title,
        b.marketSpace.type,
        b.customer.fullName,
        b.quantity,
        b.startDate,
        b.endDate,
        b.totalPrice
      ])
    });
    doc.save("booking-report.pdf");
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <h2>Booking Report</h2>

          <div className="p-4 border rounded bg-white mb-4 shadow-sm">
            <div className="row g-3">
              <div className="col-md-3">
                <label className="form-label">Select Market</label>
                <select className="form-select" value={selectedMarket} onChange={handleMarketChange}>
                  <option value="">--Select Market--</option>
                  {markets.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label">Select Floor</label>
                <select className="form-select" value={selectedFloor} onChange={handleFloorChange}>
                  <option value="">--All Floors--</option>
                  {floors.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label">Space Type</label>
                <select className="form-select" value={selectedSpaceType} onChange={e => setSelectedSpaceType(e.target.value)}>
                  <option value="">--All Types--</option>
                  {spaceTypes.map((t, idx) => (
                    <option key={idx} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label">Date Range</label>
                <select className="form-select" value={dateRange} onChange={e => setDateRange(e.target.value)}>
                  <option value="last7days">Last 7 Days</option>
                  <option value="last30days">Last 30 Days</option>
                  <option value="thisMonth">This Month</option>
                  <option value="all">All</option>
                </select>
              </div>
            </div>

            <div className="mt-3">
              <button className="btn btn-primary me-2" onClick={handleFetchBookings} disabled={loading}>
                {loading ? "Loading..." : "Filter Bookings"}
              </button>
              <button className="btn btn-success" onClick={handlePrintPDF}>Print PDF</button>
            </div>
          </div>

          {bookings.length > 0 && (
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Market Space</th>
                    <th>Type</th>
                    <th>Customer</th>
                    <th>Qty</th>
                    <th>Start</th>
                    <th>End</th>
                    <th>Total Price</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id}>
                      <td>{b.id}</td>
                      <td>{b.marketSpace.title}</td>
                      <td>{b.marketSpace.type}</td>
                      <td>{b.customer.fullName}</td>
                      <td>{b.quantity}</td>
                      <td>{b.startDate}</td>
                      <td>{b.endDate}</td>
                      <td>{b.totalPrice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManageReports;
