import React, { useEffect, useState } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import axios from "axios";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

const ManageMarketInfo = () => {
  const [markets, setMarkets] = useState([]);
  const [openMarketId, setOpenMarketId] = useState(null);

  // Form data state per market (key = marketId)
  const [formStates, setFormStates] = useState({});

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/markets");
      const enriched = res.data.map((market) => ({
        ...market,
        marketSpaces: market.marketSpaces || [],
      }));
      setMarkets(enriched);
    } catch (err) {
      toast.error("Failed to load markets");
    }
  };

  const toggleCollapse = (marketId) => {
    setOpenMarketId((prev) => (prev === marketId ? null : marketId));

    // Initialize form state if not exists
    if (!formStates[marketId]) {
      setFormStates((prev) => ({
        ...prev,
        [marketId]: {
          name: "",
          number: "",
          type: "",
          floor: "",
          price: "",
          available: true,
        },
      }));
    }
  };

  const handleInputChange = (marketId, e) => {
    const { name, value, type, checked } = e.target;
    setFormStates((prev) => ({
      ...prev,
      [marketId]: {
        ...prev[marketId],
        [name]: type === "checkbox" ? checked : value,
      },
    }));
  };

  const handleAddSpace = async (marketId) => {
    const data = formStates[marketId];
    if (!data.name || !data.number || !data.type || !data.price || !data.floor) {
      toast.warning("Please fill all required fields.");
      return;
    }

    if (isNaN(data.price) || Number(data.price) <= 0) {
      toast.warning("Price must be a positive number.");
      return;
    }

    try {
      await axios.post("http://localhost:8080/api/market-spaces", {
        ...data,
        price: Number(data.price),
        market: { id: marketId },
      });
      toast.success("Market space added!");
      fetchMarkets();
      setFormStates((prev) => ({
        ...prev,
        [marketId]: {
          name: "",
          number: "",
          type: "",
          floor: "",
          price: "",
          available: true,
        },
      }));
    } catch (error) {
      toast.error("Failed to add market space");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4 bg-light">
          <div className="container">
            <h3 className="mb-4">Manage Markets & Market Spaces</h3>
            <table className="table table-bordered table-hover">
              <thead className="table-light">
                <tr>
                  <th>Image</th>
                  <th>Market Name</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Spaces</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {markets.map((market) => (
                  <React.Fragment key={market.id}>
                    <tr>
                      <td>
                        {market.image ? (
                          <img
                            src={`data:image/png;base64,${market.image}`}
                            alt="market"
                            style={{ height: "60px", width: "100px", objectFit: "cover" }}
                          />
                        ) : (
                          "No Image"
                        )}
                      </td>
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
                      <td>{market.marketSpaces?.length || 0}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => toggleCollapse(market.id)}
                        >
                          {openMarketId === market.id ? "Hide Spaces" : "Manage Spaces"}
                        </button>
                      </td>
                    </tr>

                    {openMarketId === market.id && (
                      <tr>
                        <td colSpan="6">
                          <div className="p-3 border bg-light rounded">
                            <h5>Add Market Space for <strong>{market.name}</strong></h5>
                            <div className="row g-3 mb-3">
                              <div className="col-md-3">
                                <input
                                  type="text"
                                  name="name"
                                  placeholder="Name"
                                  className="form-control"
                                  value={formStates[market.id]?.name || ""}
                                  onChange={(e) => handleInputChange(market.id, e)}
                                />
                              </div>
                              <div className="col-md-2">
                                <input
                                  type="text"
                                  name="number"
                                  placeholder="Number"
                                  className="form-control"
                                  value={formStates[market.id]?.number || ""}
                                  onChange={(e) => handleInputChange(market.id, e)}
                                />
                              </div>
                              <div className="col-md-2">
                                <select
                                  name="type"
                                  className="form-select"
                                  value={formStates[market.id]?.type || ""}
                                  onChange={(e) => handleInputChange(market.id, e)}
                                >
                                  <option value="">Type</option>
                                  <option value="Retail">Retail</option>
                                  <option value="Wholesale">Wholesale</option>
                                  <option value="Storage">Storage</option>
                                </select>
                              </div>
                              <div className="col-md-2">
                                <select
                                  name="floor"
                                  className="form-select"
                                  value={formStates[market.id]?.floor || ""}
                                  onChange={(e) => handleInputChange(market.id, e)}
                                >
                                  <option value="">Floor</option>
                                  <option value="Ground Floor">Ground Floor</option>
                                  <option value="First Floor">First Floor</option>
                                  <option value="Second Floor">Second Floor</option>
                                </select>
                              </div>
                              <div className="col-md-2">
                                <input
                                  type="number"
                                  name="price"
                                  placeholder="Price"
                                  className="form-control"
                                  value={formStates[market.id]?.price || ""}
                                  onChange={(e) => handleInputChange(market.id, e)}
                                />
                              </div>
                              <div className="col-md-1 d-flex align-items-center">
                                <div className="form-check">
                                  <input
                                    type="checkbox"
                                    name="available"
                                    id={`available-${market.id}`}
                                    className="form-check-input"
                                    checked={formStates[market.id]?.available ?? true}
                                    onChange={(e) => handleInputChange(market.id, e)}
                                  />
                                  <label htmlFor={`available-${market.id}`} className="form-check-label">
                                    Available
                                  </label>
                                </div>
                              </div>
                              <div className="col-md-12 mt-3">
                                <button
                                  className="btn btn-success"
                                  onClick={() => handleAddSpace(market.id)}
                                >
                                  Add Space
                                </button>
                              </div>
                            </div>

                            <h6 className="mt-4">Existing Market Spaces:</h6>
                            <div className="row">
                              {(market.marketSpaces || []).map((space) => (
                                <div key={space.id} className="col-md-3 mb-3">
                                  <div className="card shadow-sm">
                                    {space.images ? (
                                      <img
                                        src={
                                          space.images.startsWith("data:image")
                                            ? space.images
                                            : `data:image/png;base64,${space.images}`
                                        }
                                        alt={space.name}
                                        className="card-img-top"
                                        style={{ height: "140px", objectFit: "cover" }}
                                      />
                                    ) : (
                                      <div className="bg-secondary text-white p-3 text-center">
                                        No Image
                                      </div>
                                    )}
                                    <div className="card-body p-2">
                                      <h6 className="mb-1">{space.name}</h6>
                                      <p className="mb-0">
                                        <strong>{space.type}</strong> - TZS {space.price.toLocaleString()}
                                      </p>
                                      <small className="text-muted">
                                        Floor: {space.floor || "N/A"} <br />
                                        {space.available ? "Available" : "Booked"}
                                      </small>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <ToastContainer />
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManageMarketInfo;
