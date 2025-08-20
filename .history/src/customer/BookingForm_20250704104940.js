import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AddCustomer = () => {
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "" // Optional if you're managing authentication
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:8080/api/customers/add", customer);
      toast.success("Registration successful!");
      localStorage.setItem("customerId", res.data.id); // save logged in ID
      setTimeout(() => navigate("/browse-market"), 1500);
    } catch (error) {
      toast.error("Failed to register.");
      console.error(error);
    }
  };

  return (
    <div className="container mt-5">
      <h3>Customer Registration</h3>
      <form onSubmit={handleSubmit}>
        <div className="row mb-3">
          <div className="col-md-6">
            <label>Name</label>
            <input type="text" name="name" className="form-control" value={customer.name} onChange={handleChange} required />
          </div>
          <div className="col-md-6">
            <label>Email</label>
            <input type="email" name="email" className="form-control" value={customer.email} onChange={handleChange} required />
          </div>
        </div>

        <div className="row mb-3">
          <div className="col-md-6">
            <label>Phone</label>
            <input type="text" name="phone" className="form-control" value={customer.phone} onChange={handleChange} required />
          </div>
          <div className="col-md-6">
            <label>Address</label>
            <input type="text" name="address" className="form-control" value={customer.address} onChange={handleChange} required />
          </div>
        </div>

        <div className="mb-3">
          <label>Password</label>
          <input type="password" name="password" className="form-control" value={customer.password} onChange={handleChange} required />
        </div>

        <div className="d-flex justify-content-end">
          <button className="btn btn-primary" type="submit">Register</button>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default AddCustomer;
