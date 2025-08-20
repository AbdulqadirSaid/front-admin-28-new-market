import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css"; // Ensure Bootstrap is imported

const API_BASE_URL = "http://localhost:8080/api/markets";

const EditMarket = () => {
  const { id } = useParams();
  const [market, setMarket] = useState({ name: "", location: "" });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMarket = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/${id}`);
        setMarket(res.data);
      } catch (error) {
        console.error("Failed to load market details", error);
        toast.error("Failed to load market details");
        navigate("/manage-markets");
      }
    };
    fetchMarket();
  }, [id, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setMarket({ ...market, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_BASE_URL}/${id}`, market);
      toast.success("Market updated successfully");
      navigate("/manage-markets");
    } catch (error) {
      console.error("Failed to update market", error);
      toast.error("Failed to update market");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4">
          <ToastContainer position="top-right" autoClose={2000} />
          <div className="container">
            <h2>Edit Market</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Market Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="name"
                  value={market.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  className="form-control"
                  name="location"
                  value={market.location}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">Update Market</button>
              <Link to="/manage-markets" className="btn btn-secondary ms-2">Cancel</Link>
            </form>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default EditMarket;
