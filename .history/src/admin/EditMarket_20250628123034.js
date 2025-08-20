import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets";

const EditMarket = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [market, setMarket] = useState({
    name: "",
    location: "",
    status: "Active",  // default value
    image: null,
  });
  const [currentImagePreview, setCurrentImagePreview] = useState(null);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/${id}`)
      .then((res) => {
        setMarket({
          name: res.data.name,
          location: res.data.location,
          status: res.data.status || "Active",
          image: null,
        });

        if (res.data.image) {
          // image is base64 string from backend
          setCurrentImagePreview(`data:image/png;base64,${res.data.image}`);
        }
      })
      .catch((err) => {
        toast.error("Failed to load market data");
        console.error(err);
      });
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setMarket((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    if (e.target.files.length > 0) {
      setMarket((prev) => ({ ...prev, image: e.target.files[0] }));
      setCurrentImagePreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", market.name);
    formData.append("location", market.location);
    formData.append("status", market.status);
    if (market.image) {
      formData.append("image", market.image);
    }

    try {
      await axios.put(`${API_BASE_URL}/update-with-image/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Market updated successfully");
      navigate("/manage-markets");
    } catch (error) {
      toast.error("Failed to update market");
      console.error(error);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4">
          <div className="container bg-white p-4 rounded shadow">
            <h2 className="text-primary mb-4">Edit Market</h2>
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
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

                <div className="col-md-6 mb-3">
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

                <div className="col-md-6 mb-3">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    name="status"
                    value={market.status}
                    onChange={handleInputChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Upload New Image (optional)</label>
                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </div>

                <div className="col-12 mb-3">
                  <label className="form-label">Current Image</label>
                  <div>
                    {currentImagePreview ? (
                      <img
                        src={currentImagePreview}
                        alt="Current Market"
                        style={{ width: "150px", height: "150px", objectFit: "cover" }}
                      />
                    ) : (
                      <p>No image available</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <button type="submit" className="btn btn-primary me-2">
                  Update Market
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate("/manage-markets")}
                >
                  Back to Markets
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
      <Footer />
      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
};

export default EditMarket;
