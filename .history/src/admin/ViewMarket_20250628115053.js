import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets";

const ViewMarket = () => {
  const { id } = useParams();
  const [market, setMarket] = useState(null);

  useEffect(() => {
    const fetchMarket = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`);
        setMarket(response.data);
      } catch (error) {
        toast.error("Failed to fetch market details");
        console.error(error);
      }
    };

    fetchMarket();
  }, [id]);

  if (!market) {
    return (
      <div className="text-center mt-5">
        <h4 className="text-muted">Loading market details...</h4>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4">
          <div className="container bg-white p-4 rounded shadow">
            <h2 className="text-primary mb-4">Market Details</h2>
            <div className="row">
              <div className="col-md-4 text-center">
                {market.image && (
                  <img
                    src={`data:image/jpeg;base64,${market.image}`}
                    alt={market.name}
                    className="img-fluid rounded shadow"
                  />
                )}
              </div>
              <div className="col-md-8">
                <table className="table">
                  <tbody>
                    <tr>
                      <th>Name:</th>
                      <td>{market.name}</td>
                    </tr>
                    <tr>
                      <th>Location:</th>
                      <td>{market.location}</td>
                    </tr>
                    <tr>
                      <th>Status:</th>
                      <td>
                        <span
                          className={
                            market.status === "Active"
                              ? "badge bg-success"
                              : "badge bg-secondary"
                          }
                        >
                          {market.status}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <Link to="/manage-markets" className="btn btn-secondary mt-3">
                  Back to Markets
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
};

export default ViewMarket;
