import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const ManageReports = () => {
  const [markets, setMarkets] = useState([]);
  const [floors, setFloors] = useState([]);
  const [spaces, setSpaces] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [marketId, setMarketId] = useState("");
  const [floorId, setFloorId] = useState("");
  const [spaceId, setSpaceId] = useState("");
  const [timeframe, setTimeframe] = useState("all");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMarkets();
    fetchBookings();
  }, []);

  const fetchMarkets = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/markets");
      setMarkets(res.data);
    } catch (err) {
      console.error("Error fetching markets:", err);
    }
  };

  const fetchFloors = async (marketId) => {
    if (!marketId) return setFloors([]);
    try {
      const res = await axios.get(`http://localhost:8080/floors/market/${marketId}`);
      setFloors(res.data);
    } catch (err) {
      console.error("Error fetching floors:", err);
    }
  };

  const fetchSpaces = async (floorId) => {
    if (!floorId) return setSpaces([]);
    try {
      const res = await axios.get(`http://localhost:8080/api/market-spaces/by-floor/${floorId}`);
      setSpaces(res.data);
    } catch (err) {
      console.error("Error fetching spaces:", err);
    }
  };

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/api/bookings");
      setBookings(res.data);
    } catch (err) {
      console.error("Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  const getProductType = (spaceTitle) => {
    switch (spaceTitle.toLowerCase()) {
      case "butchery":
        return "Meats";
      case "dry stall":
        return "Dry Goods";
      case "wet stall":
        return "Vegetables/Fish";
      case "mini-shop":
      case "vigoli":
        return "Various";
      case "mamalishe":
        return "Milk/Dairy";
      case "shop":
      case "shops":
        return "Retail Goods";
      default:
        return "General";
    }
  };

  const handleFilter = () => {
    let data = [...bookings];

    if (marketId) {
      data = data.filter((b) => b.marketSpace.floor.market.id === parseInt(marketId));
    }
    if (floorId) {
      data = data.filter((b) => b.marketSpace.floor.id === parseInt(floorId));
    }
    if (spaceId) {
      data = data.filter((b) => b.marketSpace.id === parseInt(spaceId));
    }

    if (timeframe !== "all") {
      const now = new Date();
      let startDate;
      if (timeframe === "7days") {
        startDate = new Date();
        startDate.setDate(now.getDate() - 7);
      } else if (timeframe === "30days") {
        startDate = new Date();
        startDate.setDate(now.getDate() - 30);
      } else if (timeframe === "thisMonth") {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      }
      data = data.filter((b) => new Date(b.bookingDate) >= startDate);
    }

    setFiltered(data);
  };

  const handlePrintPDF = () => {
    if (filtered.length === 0) return alert("No bookings to print");

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Booking Report", 14, 22);
    doc.setFontSize(12);

    const tableColumn = ["Booking ID", "Customer", "Market", "Floor", "Space Type", "Product", "Quantity", "Total Price", "Date"];
    const tableRows = filtered.map((b) => [
      b.id,
      b.customer.fullName,
      b.marketSpace.floor.market.name,
      b.marketSpace.floor.name,
      b.marketSpace.title,
      getProductType(b.marketSpace.title),
      b.quantity,
      b.totalPrice,
      b.bookingDate,
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30,
    });

    doc.save("booking_report.pdf");
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <h2>Booking Report</h2>
          <div className="p-4 bg-white rounded shadow-sm mb-4">
            <div className="row g-3">
              <div className="col-md-3">
                <label>Market</label>
                <select
                  className="form-select"
                  value={marketId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setMarketId(id);
                    setFloorId("");
                    setSpaceId("");
                    fetchFloors(id);
                    setSpaces([]);
                  }}
                >
                  <option value="">-- Select Market --</option>
                  {markets.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <label>Floor</label>
                <select
                  className="form-select"
                  value={floorId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setFloorId(id);
                    setSpaceId("");
                    fetchSpaces(id);
                  }}
                >
                  <option value="">-- Select Floor --</option>
                  {floors.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <label>Space Type</label>
                <select
                  className="form-select"
                  value={spaceId}
                  onChange={(e) => setSpaceId(e.target.value)}
                >
                  <option value="">-- Select Type --</option>
                  {spaces.map((s) => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <label>Timeframe</label>
                <select className="form-select" value={timeframe} onChange={(e) => setTimeframe(e.target.value)}>
                  <option value="all">All</option>
                  <option value="7days">Last 7 Days</option>
                  <option value="30days">Last 30 Days</option>
                  <option value="thisMonth">This Month</option>
                </select>
              </div>
              <div className="col-12 mt-3 text-end">
                <button className="btn btn-primary me-2" onClick={handleFilter} disabled={loading}>Filter</button>
                <button className="btn btn-success" onClick={handlePrintPDF} disabled={loading}>Print PDF</button>
              </div>
            </div>
          </div>

          <div className="table-responsive bg-white p-3 rounded shadow-sm">
            <table className="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Market</th>
                  <th>Floor</th>
                  <th>Space Type</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Total Price</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>{b.customer.fullName}</td>
                    <td>{b.marketSpace.floor.market.name}</td>
                    <td>{b.marketSpace.floor.name}</td>
                    <td>{b.marketSpace.title}</td>
                    <td>{getProductType(b.marketSpace.title)}</td>
                    <td>{b.quantity}</td>
                    <td>{b.totalPrice}</td>
                    <td>{b.bookingDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className="text-center mt-3">No bookings found for selected filters</p>}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManageReports;
