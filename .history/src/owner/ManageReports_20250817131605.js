import React, { useState, useEffect } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const API_URL = "http://localhost:8080/api";

const ManageReports = () => {
  const [markets, setMarkets] = useState([]);
  const [floors, setFloors] = useState([]);
  const [spaceTypes, setSpaceTypes] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedMarket, setSelectedMarket] = useState("");
  const [selectedFloor, setSelectedFloor] = useState("");
  const [selectedSpaceType, setSelectedSpaceType] = useState("");
  const [timeRange, setTimeRange] = useState("last7days");

  useEffect(() => {
    const fetchMarkets = async () => {
      try {
        const res = await axios.get(`${API_URL}/markets`);
        setMarkets(res.data);
      } catch (err) {
        console.error("Failed to fetch markets:", err);
      }
    };
    fetchMarkets();
  }, []);

  useEffect(() => {
    if (selectedMarket) {
      const fetchFloors = async () => {
        try {
          const res = await axios.get(`${API_URL}/floors`);
          const filtered = res.data.filter(f => f.market.id === parseInt(selectedMarket));
          setFloors(filtered);
        } catch (err) {
          console.error("Failed to fetch floors:", err);
        }
      };
      fetchFloors();
    } else {
      setFloors([]);
      setSpaceTypes([]);
    }
  }, [selectedMarket]);

  useEffect(() => {
    if (selectedFloor) {
      const floor = floors.find(f => f.id === parseInt(selectedFloor));
      if (floor) {
        const types = floor.marketSpaces?.map(s => s.type) || [];
        setSpaceTypes([...new Set(types)]);
      }
    } else {
      setSpaceTypes([]);
    }
  }, [selectedFloor, floors]);

  const handleFetchBookings = async () => {
    try {
      const res = await axios.get(`${API_URL}/bookings`);
      let filtered = res.data;

      if (selectedMarket) {
        filtered = filtered.filter(b => b.marketSpace.floor.market.id === parseInt(selectedMarket));
      }
      if (selectedFloor) {
        filtered = filtered.filter(b => b.marketSpace.floor.id === parseInt(selectedFloor));
      }
      if (selectedSpaceType) {
        filtered = filtered.filter(b => b.marketSpace.type === selectedSpaceType);
      }

      const today = new Date();
      if (timeRange === "last7days") {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(today.getDate() - 7);
        filtered = filtered.filter(b => new Date(b.bookingDate) >= sevenDaysAgo);
      } else if (timeRange === "last30days") {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);
        filtered = filtered.filter(b => new Date(b.bookingDate) >= thirtyDaysAgo);
      } else if (timeRange === "thisMonth") {
        filtered = filtered.filter(b => {
          const d = new Date(b.bookingDate);
          return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
        });
      }

      setBookings(filtered);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
    }
  };

  const handlePrintPDF = () => {
    if (bookings.length === 0) {
      alert("No bookings to print!");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Booking Report", 14, 20);

    autoTable(doc, {
      startY: 30,
      head: [["ID", "Customer", "Market", "Floor", "Space", "Type", "Qty", "Price", "Total", "Booking Date"]],
      body: bookings.map(b => [
        b.id,
        b.customer.fullName,
        b.marketSpace.floor.market.name,
        b.marketSpace.floor.name,
        b.marketSpace.title,
        b.marketSpace.type,
        b.quantity,
        b.marketSpace.price,
        b.totalPrice,
        new Date(b.bookingDate).toLocaleDateString()
      ])
    });

    doc.save("BookingReport.pdf");
  };

  return (
    <div className="p-4">
      <h2 className="mb-4">Booking Report</h2>

      <div className="row g-3 mb-3">
        <div className="col-md-3">
          <label>Market</label>
          <select className="form-select" value={selectedMarket} onChange={e => setSelectedMarket(e.target.value)}>
            <option value="">--Select Market--</option>
            {markets.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <label>Floor</label>
          <select className="form-select" value={selectedFloor} onChange={e => setSelectedFloor(e.target.value)}>
            <option value="">--Select Floor--</option>
            {floors.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <label>Space Type</label>
          <select className="form-select" value={selectedSpaceType} onChange={e => setSelectedSpaceType(e.target.value)}>
            <option value="">--Select Type--</option>
            {spaceTypes.map((s, idx) => <option key={idx} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <label>Time Range</label>
          <select className="form-select" value={timeRange} onChange={e => setTimeRange(e.target.value)}>
            <option value="last7days">Last 7 Days</option>
            <option value="last30days">Last 30 Days</option>
            <option value="thisMonth">This Month</option>
            <option value="all">All</option>
          </select>
        </div>
      </div>

      <div className="mb-3">
        <button className="btn btn-primary me-2" onClick={handleFetchBookings}>Fetch Bookings</button>
        <button className="btn btn-success" onClick={handlePrintPDF}>Print PDF</button>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Market</th>
              <th>Floor</th>
              <th>Space</th>
              <th>Type</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
              <th>Booking Date</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map(b => (
              <tr key={b.id}>
                <td>{b.id}</td>
                <td>{b.customer.fullName}</td>
                <td>{b.marketSpace.floor.market.name}</td>
                <td>{b.marketSpace.floor.name}</td>
                <td>{b.marketSpace.title}</td>
                <td>{b.marketSpace.type}</td>
                <td>{b.quantity}</td>
                <td>{b.marketSpace.price}</td>
                <td>{b.totalPrice}</td>
                <td>{new Date(b.bookingDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageReports;
