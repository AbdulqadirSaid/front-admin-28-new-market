import React, { useEffect, useState } from "react";
import axios from "axios";
import { Collapse } from "react-bootstrap";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ManageMarketInfo = () => {
  const [markets, setMarkets] = useState([]);
  const [openMarketId, setOpenMarketId] = useState(null);
  const [newSpaces, setNewSpaces] = useState({});

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/markets");
      setMarkets(response.data);
    } catch (error) {
      toast.error("Failed to fetch markets");
    }
  };

  const toggleCollapse = (marketId) => {
    setOpenMarketId(openMarketId === marketId ? null : marketId);
  };

  const handleNewSpaceChange = (marketId, field, value) => {
    setNewSpaces((prev) => ({
      ...prev,
      [marketId]: {
        ...prev[marketId],
        [field]: value,
      },
    }));
  };

  const handleAddMarketSpace = async (marketId) => {
    const data = newSpaces[marketId];
    if (!data || !data.name || !data.number || !data.type || !data.price) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      await axios.post("http://localhost:8080/api/market-spaces", {
        ...data,
        market: { id: marketId },
        available: true,
      });
      toast.success("Market space added");
      setNewSpaces((prev) => ({ ...prev, [marketId]: {} }));
      fetchMarkets();
    } catch (error) {
      toast.error("Failed to add market space");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Owner" />
        <main className="flex-grow-1 p-3 bg-light">
          <div className="container-fluid">
            <h4 className="mb-4">Manage Market Information</h4>
            <table className="table table-bordered table-hover">
              <thead className="table-primary">
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {markets.map((market, index) => (
                  <React.Fragment key={market.id}>
                    <tr>
                      <td>{index + 1}</td>
                      <td>{market.name}</td>
                      <td>{market.location}</td>
                      <td>
                        <span
                          className={`badge ${
                            market.status === "Active"
                              ? "bg-success"
                              : market.status === "Inactive"
                              ? "bg-danger"
                              : "bg-warning"
                          }`}
                        >
                          {market.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => toggleCollapse(market.id)}
                        >
                          {openMarketId === market.id ? "Hide Spaces" : "Manage Spaces"}
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td colSpan="5" className="p-0">
                        <Collapse in={openMarketId === market.id}>
                          <div className="p-3 bg-white border">
                            <h6>Add New Market Space</h6>
                            <div className="row mb-3">
                              <div className="col-md-3">
                                <input
                                  type="text"
                                  placeholder="Name"
                                  className="form-control"
                                  value={newSpaces[market.id]?.name || ""}
                                  onChange={(e) =>
                                    handleNewSpaceChange(market.id, "name", e.target.value)
                                  }
                                />
                              </div>
                              <div className="col-md-2">
                                <input
                                  type="text"
                                  placeholder="Number"
                                  className="form-control"
                                  value={newSpaces[market.id]?.number || ""}
                                  onChange={(e) =>
                                    handleNewSpaceChange(market.id, "number", e.target.value)
                                  }
                                />
                              </div>
                              <div className="col-md-2">
                                <input
                                  type="text"
                                  placeholder="Type"
                                  className="form-control"
                                  value={newSpaces[market.id]?.type || ""}
                                  onChange={(e) =>
                                    handleNewSpaceChange(market.id, "type", e.target.value)
                                  }
                                />
                              </div>
                              <div className="col-md-2">
                                <input
                                  type="number"
                                  placeholder="Price"
                                  className="form-control"
                                  value={newSpaces[market.id]?.price || ""}
                                  onChange={(e) =>
                                    handleNewSpaceChange(market.id, "price", e.target.value)
                                  }
                                />
                              </div>
                              <div className="col-md-3">
                                <button
                                  className="btn btn-success w-100"
                                  onClick={() => handleAddMarketSpace(market.id)}
                                >
                                  Add Market Space
                                </button>
                              </div>
                            </div>

                            <h6>Existing Market Spaces</h6>
                            <ul className="list-group">
                              {market.marketSpaces.length > 0 ? (
                                market.marketSpaces.map((space) => (
                                  <li
                                    key={space.id}
                                    className="list-group-item d-flex justify-content-between align-items-center"
                                  >
                                    {space.name} - {space.type} - TZS {space.price.toLocaleString()}
                                    <span
                                      className={`badge rounded-pill ${
                                        space.available ? "bg-success" : "bg-danger"
                                      }`}
                                    >
                                      {space.available ? "Available" : "Booked"}
                                    </span>
                                  </li>
                                ))
                              ) : (
                                <li className="list-group-item">No market spaces yet.</li>
                              )}
                            </ul>
                          </div>
                        </Collapse>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={4000} />
    </div>
  );
};

export default ManageMarketInfo;
