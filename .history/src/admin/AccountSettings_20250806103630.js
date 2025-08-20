// src/admin/AccountSettings.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

// You will likely need to get the user's token from localStorage or context
const token = localStorage.getItem("token"); // Assuming you store the token here

const AccountSettings = () => {
  const [formData, setFormData] = useState({
    adminName: "",
    adminUsername: "",
    adminEmail: "",
    adminPhone: "",
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
    adminProfileImage: null,
  });

  const [currentProfileImage, setCurrentProfileImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // 1. Fetches existing admin data on component mount
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const response = await axios.get("http://localhost:8080/api/admin/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const adminData = response.data;
        setFormData({
          ...formData,
          adminName: adminData.name,
          adminUsername: adminData.username,
          adminEmail: adminData.email,
          adminPhone: adminData.phone || "",
        });
        setCurrentProfileImage(adminData.profileImagePath);
      } catch (err) {
        console.error("Failed to fetch admin data:", err);
        setError("Failed to load account settings.");
      }
    };
    fetchAdminData();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData({
      ...formData,
      [name]: type === "file" ? files[0] : value,
    });
  };

  // 2. Corrected handleSubmit function to use FormData
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    // Basic password validation
    if (
      formData.newPassword &&
      formData.newPassword !== formData.confirmNewPassword
    ) {
      setError("New password and confirm new password do not match.");
      setLoading(false);
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("adminName", formData.adminName);
    formDataToSend.append("adminUsername", formData.adminUsername);
    formDataToSend.append("adminEmail", formData.adminEmail);
    formDataToSend.append("adminPhone", formData.adminPhone);
    formDataToSend.append("currentPassword", formData.currentPassword);
    
    if (formData.newPassword) {
      formDataToSend.append("newPassword", formData.newPassword);
    }
    
    if (formData.adminProfileImage) {
      formDataToSend.append("adminProfileImage", formData.adminProfileImage);
    }

    try {
      const response = await axios.put(
        "http://localhost:8080/api/admin/account-settings",
        formDataToSend,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(response.data.message);
      
      // Update the current profile image state if a new image was uploaded
      if (response.data.newProfileImagePath) {
         setCurrentProfileImage(response.data.newProfileImagePath);
      }

    } catch (err) {
      console.error("Error updating admin settings:", err);
      setError(
        err.response?.data?.message || "Failed to update admin settings. Please try again."
      );
    } finally {
      setLoading(false);
      // Clear password fields after submission
      setFormData((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      }));
    }
  };

  return (
    <div
      className="d-flex flex-column min-vh-100"
      style={{ backgroundColor: "#f5f7fa" }}
    >
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main
          className="flex-grow-1 overflow-auto p-3"
          style={{ backgroundColor: "#f8f9fa" }}
        >
          <div className="container-fluid mt-4">
            <div className="card shadow-lg p-4 bg-white border-0 rounded-4">
              <h2 className="mb-4 text-primary fw-bold">
                <i className="bi bi-gear-fill me-3"></i>Admin Account Settings
              </h2>
              <p className="mb-4 text-muted lead">
                Manage your administrative profile details and security settings.
              </p>

              {message && <div className="alert alert-success">{message}</div>}
              {error && <div className="alert alert-danger">{error}</div>}

              <form onSubmit={handleSubmit} className="mb-4">
                {/* Profile Information */}
                <h4 className="mb-3 text-secondary">Profile Information</h4>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label htmlFor="adminName" className="form-label">Full Name</label>
                    <input
                      type="text"
                      id="adminName"
                      name="adminName"
                      className="form-control"
                      value={formData.adminName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="adminUsername" className="form-label">Username</label>
                    <input
                      type="text"
                      id="adminUsername"
                      name="adminUsername"
                      className="form-control"
                      value={formData.adminUsername}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="row mb-4">
                  <div className="col-md-6">
                    <label htmlFor="adminEmail" className="form-label">Email</label>
                    <input
                      type="email"
                      id="adminEmail"
                      name="adminEmail"
                      className="form-control"
                      value={formData.adminEmail}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="adminPhone" className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      id="adminPhone"
                      name="adminPhone"
                      className="form-control"
                      value={formData.adminPhone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Password Change */}
                <h4 className="mb-3 text-secondary mt-4">Change Password</h4>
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
                <div className="row mb-4">
                  <div className="col-md-6">
                    <label htmlFor="newPassword" className="form-label">New Password</label>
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
                    <label htmlFor="confirmNewPassword" className="form-label">Confirm New Password</label>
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

                {/* Profile Image Upload */}
                <h4 className="mb-3 text-secondary mt-4">Profile Image</h4>
                <div className="mb-4">
                  <label htmlFor="adminProfileImage" className="form-label">Upload New Profile Image</label>
                  <input
                    type="file"
                    id="adminProfileImage"
                    name="adminProfileImage"
                    className="form-control"
                    onChange={handleChange}
                    accept="image/*"
                  />
                  {currentProfileImage && (
                    <small className="form-text text-muted mt-2 d-block">
                      Current Image:{" "}
                      <a href={currentProfileImage} target="_blank" rel="noopener noreferrer">
                        View
                      </a>
                    </small>
                  )}
                </div>

                <div className="d-flex justify-content-end mt-4">
                  <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                    {loading ? "Saving..." : "Save Admin Settings"}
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

export default AccountSettings;