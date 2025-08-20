import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const API_URL = "http://localhost:8080/api/customers";

const AddCustomer = () => {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    address: "",
    status: "Active",
    images: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!customer.name.trim()) newErrors.name = "Name is required";
    if (!customer.username.trim()) newErrors.username = "Username is required";
    if (!customer.email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(customer.email))
      newErrors.email = "Email is invalid";
    if (!customer.phone.trim()) newErrors.phone = "Phone is required";
    if (!customer.address.trim()) newErrors.address = "Address is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomer((prev) => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the form errors");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post(API_URL, customer, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.status === 201) {
        toast.success("Customer added successfully!");
        setTimeout(() => navigate("/manage-customers"), 1500);
      }
    } catch (error) {
      let errorMessage = "Failed to add customer";

      if (error.response) {
        // Server responded with error status (4xx, 5xx)
        if (error.response.data && error.response.data.message) {
          errorMessage = error.response.data.message;
        } else {
          errorMessage = `Server error: ${error.response.status}`;
        }

        // Handle validation errors from server
        if (error.response.status === 400 && error.response.data.errors) {
          setErrors(error.response.data.errors);
        }
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = "No response from server. Check your connection.";
      } else {
        // Other errors
        errorMessage = error.message;
      }

      toast.error(errorMessage);
      console.error("Error details:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container bg-white p-4 rounded shadow">
      {/* ... other JSX remains the same ... */}

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="name" className="form-label">
              Full Name*
            </label>
            <input
              type="text"
              className={`form-control ${errors.name ? "is-invalid" : ""}`}
              id="name"
              name="name"
              value={customer.name}
              onChange={handleChange}
            />
            {errors.name && (
              <div className="invalid-feedback">{errors.name}</div>
            )}
          </div>

          {/* Add similar error handling for other fields */}
          <div className="col-md-6">
            <label htmlFor="email" className="form-label">
              Email*
            </label>
            <input
              type="email"
              className={`form-control ${errors.email ? "is-invalid" : ""}`}
              id="email"
              name="email"
              value={customer.email}
              onChange={handleChange}
            />
            {errors.email && (
              <div className="invalid-feedback">{errors.email}</div>
            )}
          </div>

          {/* Other form fields... */}

          <div className="col-12 mt-4">
            <button
              type="submit"
              className="btn btn-primary me-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save Customer"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddCustomer;
