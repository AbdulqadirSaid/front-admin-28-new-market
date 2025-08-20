// src/admin/EditMarket.js
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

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
      }
    };
    fetchMarket();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setMarket({ ...market, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_BASE_URL}/${id}`, market);
      navigate("/manage-markets");
    } catch (error) {
      console.error("Failed to update market", error);
    }
  };

  return (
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
      </form>
    </div>
  );
};

export default EditMarket;
