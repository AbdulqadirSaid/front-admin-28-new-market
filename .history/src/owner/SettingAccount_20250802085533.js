import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import axios from "axios";

const SettingAccount = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const ownerId = user?.id; // Assuming the user object contains the owner ID

  const [formData, setFormData] = useState({
    ownerName: "",
    ownerUsername: "",
    ownerEmail: "",
    ownerPhone: "",
    currentPassword: "",
    ownerProfileImage: null,
  });

  useEffect(() => {
    const fetchMarketOwnerData = async () => {
      if (!ownerId) {
        alert("Owner not logged in.");
        return;
      }

      try {
        const response = await axios.get(`http://localhost:8080/api/market-owners/${ownerId}`);
        const ownerData = response.data;

        setFormData({
          ownerName: ownerData.name,
          ownerUsername: ownerData.username,
          ownerEmail: ownerData.email,
          ownerPhone: ownerData.phone,
          currentPassword: "",
          ownerProfileImage: ownerData.images ? URL.createObjectURL(new Blob([ownerData.images])) : null,
        });
      } catch (error) {
        console.error("Error fetching market owner data:", error);
      }
    };

    fetchMarketOwnerData();
  }, [ownerId]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData({
      ...formData,
      [name]: type === "file" ? files[0] : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.ownerName);
    formDataToSend.append("username", formData.ownerUsername);
    formDataToSend.append("email", formData.ownerEmail);
    formDataToSend.append("phone", formData.ownerPhone || "");
    if (formData.currentPassword) formDataToSend.append("currentPassword", formData.currentPassword);
    if (formData.ownerProfileImage) formDataToSend.append("images", formData.ownerProfileImage);

    try {
      const response = await fetch(`http://localhost:8080/api/market-owners/update/${ownerId}`, {
        method: "PATCH",
        body: formDataToSend,
      });

      const result = await response.text();

      if (response.ok) {
        alert("Settings updated successfully!");
      } else {
        alert("Failed to update settings: " + result);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error occurred while updating settings.");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <h2>Market Owner Account Settings</h2>
          <p>Manage your market owner profile and security settings.</p>

          <form onSubmit={handleSubmit} className="mb-4 p-4 border rounded bg-white">
            <h4>Profile Information</h4>

            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="ownerName" className="form-label">Full Name</label>
                <input
                  type="text"
                  id="ownerName"
                  name="ownerName"
                  className="form-control"
                  value={formData.ownerName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="ownerUsername" className="form-label">Username</label>
                <input
                  type="text"
                  id="ownerUsername"
                  name="ownerUsername"
                  className="form-control"
                  value={formData.ownerUsername}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="ownerEmail" className="form-label">Email</label>
                <input
                  type="email"
                  id="ownerEmail"
                  name="ownerEmail"
                  className="form-control"
                  value={formData.ownerEmail}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="ownerPhone" className="form-label">Phone Number</label>
                <input
                  type="tel"
                  id="ownerPhone"
                  name="ownerPhone"
                  className="form-control"
                  value={formData.ownerPhone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <h4 className="mt-4">Change Password</h4>
            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="currentPassword" className="form-label">Current Password</label>
                <input
                  type="password"
                  id="currentPassword"
                  name="currentPassword"
                  className="form-control"
                  value={formData.currentPassword}
                  onChange={handleChange}
                />
              </div>
            </div>

            <h4 className="mt-4">Profile Image</h4>
            <div className="mb-4">
              <label htmlFor="ownerProfileImage" className="form-label">Upload New Profile Image</label>
              <input
                type="file"
                id="ownerProfileImage"
                name="ownerProfileImage"
                className="form-control"
                onChange={handleChange}
                accept="image/*"
              />
              {formData.ownerProfileImage && (
                <small className="form-text text-muted mt-2 d-block">
                  Current Image:{" "}
                  <a
                    href={formData.ownerProfileImage}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View
                  </a>
                </small>
              )}
            </div>

            <div className="d-flex justify-content-end mt-4">
              <button type="submit" className="btn btn-primary">Save Market Owner Settings</button>
            </div>
          </form>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default SettingAccount;
