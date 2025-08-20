import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; // <--- important
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = "http://localhost:8080/api/bookings";

const ManageReports = () => {
  const [bookings, setBookings] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [marketId, setMarketId] = useState("");
  const [floor, setFloor] = useState("");
  const [spaceType, setSpaceType] = useState("");
  const [timeframe, setTimeframe] = useState("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      setBookings(res.data);

      // extract unique markets
      const uniqueMarkets = Array.from(
        new Map(
          res.data.map((b) => [b.marketSpace.floor.market.id, b.marketSpace.floor.market])
        ).values()
      );
      setMarkets(uniqueMarkets);

      setFiltered(res.data); // initial display
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    let data = [...bookings];

    if (marketId) {
      data = data.filter((b) => b.marketSpace.floor.market.id === parseInt(marketId));
    }
    if (floor) {
      data = data.filter((b) => b.marketSpace.floor.name === floor);
    }
    if (spaceType) {
      data = data.filter(
        (b) => `${b.marketSpace.title} (${b.marketSpace.type})` === spaceType
      );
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

    const tableColumn = [
      "Booking ID",
      "Customer",
      "Market",
      "Floor",
      "Space Type",
      "Quantity",
      "Total Price",
      "Date",
    ];
    const tableRows = filtered.map((b) => [
      b.id,
      b.customer.fullName,
      b.marketSpace.floor.market.name,
      b.marketSpace.floor.name,
      `${b.marketSpace.title} (${b.marketSpace.type})`,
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

  // Get unique floors for selected market
  const getFloors = () => {
    if (!marketId) return [];
    const marketBookings = bookings.filter(
      (b) => b.marketSpace.floor.market.id === parseInt(marketId)
    );
    return Array.from(new Set(marketBookings.map((b) => b.marketSpace.floor.name)));
  };

  // Get unique space types for selected market + floor
  const getSpaceTypes = () => {
    if (!marketId || !floor) return [];
    const filteredBookings = bookings.filter(
      (b) =>
        b.marketSpace.floor.market.id === parseInt(marketId) &&
        b.marketSpace.floor.name === floor
    );
    return Array.from(new Set(filteredBookings.map((b) => `${b.marketSpace.title} (${b.marketSpace.type})`)));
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
                  onChange={(e) => {setMarketId(e.target.value); setFloor(""); setSpaceType("");}}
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
                  value={floor}
                  onChange={(e) => {setFloor(e.target.value); setSpaceType("");}}
                >
                  <option value="">-- Select Floor --</option>
                  {getFloors().map((f, idx) => (
                    <option key={idx} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label>Space Type</label>
                <select
                  className="form-select"
                  value={spaceType}
                  onChange={(e) => setSpaceType(e.target.value)}
                >
                  <option value="">-- Select Type --</option>
                  {getSpaceTypes().map((s, idx) => (
                    <option key={idx} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label>Timeframe</label>
                <select
                  className="form-select"
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="7days">Last 7 Days</option>
                  <option value="30days">Last 30 Days</option>
                  <option value="thisMonth">This Month</option>
                </select>
              </div>

              <div className="col-12 mt-3 text-end">
                <button className="btn btn-primary me-2" onClick={handleFilter} disabled={loading}>
                  Filter
                </button>
                <button className="btn btn-success" onClick={handlePrintPDF} disabled={loading}>
                  Print PDF
                </button>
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
                    <td>{`${b.marketSpace.title} (${b.marketSpace.type})`}</td>
                    <td>{b.quantity}</td>
                    <td>{b.totalPrice}</td>
                    <td>{b.bookingDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p className="text-center mt-3">No bookings found for selected filters</p>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManageReports;
