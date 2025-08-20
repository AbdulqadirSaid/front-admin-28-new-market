You've asked why the list of market owners isn't loading in your `AddMarket` component. Let's analyze the code you provided for both your React frontend and your Spring backend to find the cause.

The issue isn't with your frontend code itself, but with the data it's trying to display. The problem lies in the names of the properties you're using.

-----

### The Problem: Mismatch in Property Names

Your React frontend is trying to display the `username` property for each market owner in the dropdown menu:

```jsx
// From your React AddMarket.js component
<option key={owner.id} value={owner.id}>
    {owner.username}  {/* <-- This is the issue */}
</option>
```

However, the `MarketOwner` class on your backend doesn't have a `username` field. When the frontend receives the list of owners from the `getAllMarketOwners` endpoint, it contains a property called `fullName`.

Because the `username` property doesn't exist, React renders an empty string, and you don't see any names in the dropdown.

-----

### The Solution: Use the Correct Property Name

To fix this, simply change the property name in your React code from `owner.username` to `owner.fullName`. This will correctly display the full name of each market owner.

Here is the corrected code for the **`AddMarket.js`** component:

```jsx
// Corrected AddMarket.js code

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = "http://localhost:8080/api/markets";
const OWNER_API = "http://localhost:8080/api/market-owners";

const AddMarket = () => {
  const [market, setMarket] = useState({
    name: "",
    location: "",
    status: "Active",
    image: null,
    ownerId: "",
  });

  const [owners, setOwners] = useState([]);
  const navigate = useNavigate();

  // Load Market Owners
  useEffect(() => {
    axios
      .get(OWNER_API)
      .then((res) => {
        setOwners(res.data);
      })
      .catch((err) => {
        console.error("Failed to load market owners", err);
        toast.error("Failed to load market owners");
      });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setMarket((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    if (e.target.files.length > 0) {
      setMarket((prev) => ({ ...prev, image: e.target.files[0] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", market.name);
    formData.append("location", market.location);
    formData.append("status", market.status);
    formData.append("ownerId", market.ownerId);

    if (market.image) {
      formData.append("image", market.image);
    }

    try {
      await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Market added successfully");
      navigate("/manage-markets");
    } catch (error) {
      if (error.response) {
        console.error("Error submitting form:", error.response.data);
        toast.error(
          `Failed to add market: ${
            error.response.data.message || error.response.statusText
          }`
        );
      } else if (error.request) {
        console.error("Error submitting form: No response received", error.request);
        toast.error("Failed to add market: No response from server");
      } else {
        console.error("Error submitting form:", error.message);
        toast.error(`Failed to add market: ${error.message}`);
      }
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-4">
          <div className="container bg-white p-4 rounded shadow">
            <h2 className="text-primary mb-4">Add New Market</h2>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                {/* Left Column */}
                <div className="col-md-6">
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

                  <div className="mb-3">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      name="status"
                      value={market.status}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Pending">Pending</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                </div>

                {/* Right Column */}
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Select Market Owner</label>
                    <select
                      className="form-select"
                      name="ownerId"
                      value={market.ownerId}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">-- Select Owner --</option>
                      {owners.map((owner) => (
                        <option key={owner.id} value={owner.id}>
                          {owner.fullName} {/* <-- CORRECTED LINE */}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Upload Image (optional)</label>
                    <input
                      type="file"
                      className="form-control"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <button type="submit" className="btn btn-success me-2">
                  Add Market
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate("/manage-markets")}
                >
                  Cancel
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

export default AddMarket;
```