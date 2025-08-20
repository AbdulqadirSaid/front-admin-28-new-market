// src/owner/SettingAccount.js
import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import axios from "axios";

const SettingAccount = () => {
  const [formData, setFormData] = useState({
    ownerName: "",
    ownerUsername: "",
    ownerEmail: "",
    ownerPhone: "",
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
    ownerProfileImage: null,
  });

  const ownerId = 1; // Replace with the actual owner ID you want to fetch

  useEffect(() => {
    const fetchMarketOwnerData = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/market-owners/${ownerId}`);
        const ownerData = response.data;

        setFormData({
          ownerName: ownerData.name,
          ownerUsername: ownerData.username,
          ownerEmail: ownerData.email,
          ownerPhone: ownerData.phone,
          currentPassword: "",
          newPassword: "",
          confirmNewPassword: "",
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

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      formData.newPassword &&
      formData.newPassword !== formData.confirmNewPassword
    ) {
      alert("New password and confirm password do not match.");
      return;
    }

    console.log("Market Owner Account Settings Submitted:", formData);

    alert("Market Owner settings saved successfully!");
    setFormData((prev) => ({
      ...prev,
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    }));
  };

  return (
    <div
      className="d-flex flex-column min-vh-100"
      style={{ backgroundColor: "#f5f7fa" }}
    >
      <Header />

      <div className="d-flex flex-grow-1">
        <Sidebar />

        <main
          className="flex-grow-1 overflow-auto p-3"
          style={{ backgroundColor: "#f8f9fa" }}
        >
          <div className="container-fluid mt-4">
            <div className="card shadow-lg p-4 bg-white border-0 rounded-4">
              <h2 className="mb-4 text-primary fw-bold">
                <i className="bi bi-person-circle me-3"></i>Market Owner Account
                Settings
              </h2>
              <p className="mb-4 text-muted lead">
                Manage your market owner profile and security settings.
              </p>
              <form onSubmit={handleSubmit} className="mb-4">
                <h4 className="mb-3 text-secondary">Profile Information</h4>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label htmlFor="ownerName" className="form-label">
                      Full Name
                    </label>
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
                    <label htmlFor="ownerUsername" className="form-label">
                      Username
                    </label>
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

                <div className="row mb-4">
                  <div className="col-md-6">
                    <label htmlFor="ownerEmail" className="form-label">
                      Email
                    </label>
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
                    <label htmlFor="ownerPhone" className="form-label">
                      Phone Number
                    </label>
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

                <h4 className="mb-3 text-secondary mt-4">Change Password</h4>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label htmlFor="currentPassword" className="form-label">
                      Current Password
                    </label>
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
                <div className="row mb-4">
                  <div className="col-md-6">
                    <label htmlFor="newPassword" className="form-label">
                      New Password
                    </label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      className="form-control"
                      value={formData.newPassword}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="confirmNewPassword" className="form-label">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      id="confirmNewPassword"
                      name="confirmNewPassword"
                      className="form-control"
                      value={formData.confirmNewPassword}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <h4 className="mb-3 text-secondary mt-4">Profile Image</h4>
                <div className="mb-4">
                  <label htmlFor="ownerProfileImage" className="form-label">
                    Upload New Profile Image
                  </label>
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
                  <button type="submit" className="btn btn-primary btn-lg">
                    Save Market Owner Settings
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default SettingAccount;
