// src/admin/ViewMarket.js
import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api/markets";

const ViewMarket = () => {
  const { id } = useParams();
  const [market, setMarket] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMarket = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/${id}`);
        setMarket(res.data);
      } catch (error) {
        console.error("Failed to load market details", error);
        navigate("/manage-markets");
      }
    };
    fetchMarket();
  }, [id, navigate]);

  if (!market) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container">
      <h2>View Market</h2>
      <p>
        <strong>Name:</strong> {market.name}
      </p>
      <p>
        <strong>Location:</strong> {market.location}
      </p>
      <Link to={`/edit-market/${market.id}`} className="btn btn-warning">
        Edit Market
      </Link>
      <Link to="/manage-markets" className="btn btn-secondary">
        Back to Markets
      </Link>
    </div>
  );
};

export default ViewMarket;
