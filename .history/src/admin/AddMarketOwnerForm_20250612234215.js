import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://localhost:8080/api/market-owners";

const AddMarketOwnerForm = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    market: "",
    status: "Active",
    address: "",
    joinedDate: "",
    lastLogin: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?\d{10,15}$/;

    if (!formData.name.trim()) errors.name = "Name is required";
    if (!formData.username.trim()) errors.username = "Username is required";
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Invalid email format";
    }
    if (!formData.phone.trim()) {
      errors.phone = "Phone is required";
    } else if (!phoneRegex.test(formData.phone)) {
      errors.phone = "Invalid phone number";
    }
    if (!formData.password) errors.password = "Password is required";
    else if (formData.password.length < 6)
      errors.password = "Password must be at least 6 characters";
    if (!formData.market.trim()) errors.market = "Market is required";
    if (!formData.address.trim()) errors.address = "Address is required";

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        role: "MARKET_OWNER",
        joinedDate:
          formData.joinedDate || new Date().toISOString().slice(0, 10),
        lastLogin: formData.lastLogin || new Date().toISOString(),
      };

      await axios.post(API_BASE_URL, payload);
      setSuccess(true);
      navigate("/market-owners"); // Immediate navigation
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create market owner");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(-1); // Navigate back to the previous page
  };

  return (
    <div className="container py-5">
      <div className="card shadow">
        <div className="card-header bg-primary text-white">
          <h2 className="mb-0">
            <i className="bi bi-person-plus me-2"></i>
            Add New Market Owner
          </h2>
        </div>

        <div className="card-body">
          {error && (
            <div className="alert alert-danger">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              <i className="bi bi-check-circle-fill me-2"></i>
              Market owner created successfully!
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className={`form-control ${
                    validationErrors.name ? "is-invalid" : ""
                  }`}
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                />
                {validationErrors.name && (
                  <div className="invalid-feedback">
                    {validationErrors.name}
                  </div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label">Username *</label>
                <input
                  type="text"
                  className={`form-control ${
                    validationErrors.username ? "is-invalid" : ""
                  }`}
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                />
                {validationErrors.username && (
                  <div className="invalid-feedback">
                    {validationErrors.username}
                  </div>
                )}
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  className={`form-control ${
                    validationErrors.email ? "is-invalid" : ""
                  }`}
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
                {validationErrors.email && (
                  <div className="invalid-feedback">
                    {validationErrors.email}
                  </div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label">Phone *</label>
                <input
                  type="tel"
                  className={`form-control ${
                    validationErrors.phone ? "is-invalid" : ""
                  }`}
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
                {validationErrors.phone && (
                  <div className="invalid-feedback">
                    {validationErrors.phone}
                  </div>
                )}
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Password *</label>
                <input
                  type="password"
                  className={`form-control ${
                    validationErrors.password ? "is-invalid" : ""
                  }`}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                />
                {validationErrors.password && (
                  <div className="invalid-feedback">
                    {validationErrors.password}
                  </div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label">Market *</label>
                <input
                  type="text"
                  className={`form-control ${
                    validationErrors.market ? "is-invalid" : ""
                  }`}
                  name="market"
                  value={formData.market}
                  onChange={handleChange}
                />
                {validationErrors.market && (
                  <div className="invalid-feedback">
                    {validationErrors.market}
                  </div>
                )}
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Address *</label>
                <input
                  type="text"
                  className={`form-control ${
                    validationErrors.address ? "is-invalid" : ""
                  }`}
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                />
                {validationErrors.address && (
                  <div className="invalid-feedback">
                    {validationErrors.address}
                  </div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label">Joined Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="joinedDate"
                  value={formData.joinedDate}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Last Login</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  name="lastLogin"
                  value={formData.lastLogin}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-3 mt-4">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleCancel}
                disabled={loading}
              >
                <i className="bi bi-x-circle me-2"></i>
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Creating...
                  </>
                ) : (
                  <>
                    <i className="bi bi-save me-2"></i>
                    Create Market Owner
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddMarketOwnerForm;
